import mongoose from "mongoose";

import Order from "../model/order.model.js";
import Medicine from "../model/product.model.js";
import User from "../model/user.model.js";
import Cart from "../model/cart.model.js";



export const bookOrder = async (req, res) => {
    try {
        const userId = req.user._id;
        const { addressId, paymentMethod } = req.body;

        // Validate payment method
        if (!["cod", "upi"].includes(paymentMethod)) {
            return res.status(400).json({
                success: false,
                message: "Invalid payment method"
            });
        }

        if (!mongoose.Types.ObjectId.isValid(addressId)) {
            return res.status(400).json({
                success: false,
                message: "Select a saved delivery address"
            });
        }

        // Resolve the embedded address by its nested _id and authenticated owner.
        const user = await User.findOne(
            {
                _id: userId,
                addresses: { $elemMatch: { _id: new mongoose.Types.ObjectId(addressId) } }
            },
            { "addresses.$": 1 }
        );

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "Saved delivery address not found for this user"
            });
        }

        const deliveryAddress = user.addresses[0];
        if (!deliveryAddress) {
            return res.status(404).json({
                success: false,
                message: "Saved delivery address not found"
            });
        }

        const requiredAddressFields = [
            "fullName",
            "phone",
            "addressLine",
            "city",
            "state",
            "pincode"
        ];
        const missingAddressField = requiredAddressFields.find(
            (field) => !deliveryAddress[field]
        );
        if (missingAddressField) {
            return res.status(400).json({
                success: false,
                message: "Selected saved address is incomplete. Please update it in your profile."
            });
        }

        // Build order lines from the authenticated user's persisted cart.
        const cart = await Cart.findOne({ user: userId });
        if (!cart || cart.items.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Please add medicines to your cart"
            });
        }

        const orderItems = [];
        let subtotalAmount = 0;

        // Validate and fetch medicines
        for (const item of cart.items) {
            const productId = item.product?._id ?? item.product;
            const quantity = Number(item.quantity);

            if (
                !mongoose.Types.ObjectId.isValid(productId) ||
                !Number.isInteger(quantity) ||
                quantity < 1
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid product ID or quantity"
                });
            }

            const medicine = await Medicine.findById(productId).lean();

            if (!medicine || medicine.isDiscontinued === true) {
                return res.status(404).json({
                    success: false,
                    message: "Medicine not found or discontinued"
                });
            }

            // Handle imported prices such as "₹1,234.50" as well as numbers.
            const rawPrice = medicine.price ?? medicine["price(₹)"] ?? medicine.sellingPrice;
            const normalizedPrice = typeof rawPrice === "string"
                ? rawPrice.trim().replace(/^(?:₹|INR|Rs\.?)\s*/i, "").replace(/,/g, "").replace(/[^\d.-]/g, "")
                : rawPrice;
            const price = normalizedPrice === "" || normalizedPrice === undefined
                ? Number.NaN
                : Number(normalizedPrice);
            if (!Number.isFinite(price) || price < 0) {
                return res.status(400).json({
                    success: false,
                    message: `Invalid price for ${medicine.name}`
                });
            }

            // Save medicine snapshot
            orderItems.push({
                productId: medicine._id,
                itemName: medicine.name,
                quantity,
                price,
                imageUrl: medicine.imageUrl || medicine.image || ""
            });

            subtotalAmount += price * quantity;
        }

        const deliveryFee = subtotalAmount >= 499 ? 0 : 40;
        const totalAmount = subtotalAmount + deliveryFee;

        // Create order
        const order = await Order.create({
            userId,

            items: orderItems,

            deliveryAddress: {
                fullName: deliveryAddress.fullName,
                phone: deliveryAddress.phone,
                addressLine: deliveryAddress.addressLine,
                city: deliveryAddress.city,
                state: deliveryAddress.state,
                pincode: deliveryAddress.pincode,
                landmark: deliveryAddress.landmark || "",
                addressType: deliveryAddress.addressType || "Home"
            },

            subtotalAmount: Number(subtotalAmount.toFixed(2)),
            deliveryFee,
            paymentMethod,
            paymentStatus: "pending",
            totalAmount: Number(totalAmount.toFixed(2))
        });

        let cartCleared = true;
        try {
            await Cart.findOneAndDelete({ user: userId });
        } catch (error) {
            cartCleared = false;
            console.error("Order created but cart could not be cleared:", error);
        }


        return res.status(201).json({
            success: true,
            message: "Order placed successfully",
            order,
            cartCleared
        });

    } catch (error) {
        console.error("Book order error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to place order",
            error: error.message
        });
    }
};


// ==========================================
// 2. GET MY ORDERS
// ==========================================

export const getMyOrders = async (req, res) => {
    try {
        const userId = req.user._id;

        const orders = await Order.find({ userId })
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: orders.length,
            orders
        });

    } catch (error) {
        console.error("Get my orders error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch your orders"
        });
    }
};


// ==========================================
// 3. GET SINGLE ORDER
// ==========================================

export const getOrderById = async (req, res) => {
    try {
        const userId = req.user._id;
        const { orderId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(orderId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid order ID"
            });
        }

        const order = await Order.findOne({
            _id: orderId,
            userId
        });

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found"
            });
        }

        return res.status(200).json({
            success: true,
            order
        });

    } catch (error) {
        console.error("Get order error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch order"
        });
    }
};


// ==========================================
// 4. CANCEL ORDER
// ==========================================

export const cancelOrder = async (req, res) => {
    try {
        const userId = req.user._id;
        const { orderId } = req.params;
        const { shopownerId } = req.body;

        if (!mongoose.Types.ObjectId.isValid(orderId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid order ID"
            });
        }

        const shopowner = await User.findOne({
            userId,
            role:"shopowner"
        })
        if(!shopowner){
            console.error("User is not a shop owner:", userId);
            return res.status(403).json({
                success: false,
                message: "Only shopowners can cancel orders"
            });
        }
        const order = await Order.findOne({
            _id: orderId,
            userId
        });

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found"
            });
        }

        if (order.orderStatus !== "pending") {
            return res.status(400).json({
                success: false,
                message: "Only pending orders can be cancelled"
            });
        }

        order.orderStatus = "cancelled";

        await order.save();

        return res.status(200).json({
            success: true,
            message: "Order cancelled successfully",
            order
        });

    } catch (error) {
        console.error("Cancel order error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to cancel order"
        });
    }
};


// ==========================================
// 5. GET ALL ORDERS (ADMIN)
// ==========================================

export const getAllOrders = async (req, res) => {
    try {
        const orders = await Order.find()
            .populate("userId", "username gmail phone")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: orders.length,
            orders
        });

    } catch (error) {
        console.error("Get all orders error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch orders"
        });
    }
};


// ==========================================
// 6. UPDATE ORDER STATUS (ADMIN)
// ==========================================

export const updateOrderStatus = async (req, res) => {
    try {
        const { orderId } = req.params;
        const { orderStatus } = req.body;
        const { userId } = req.body;
        const allowedStatuses = [
            "pending",
            "accepted",
            "processing",
            "shipped",
            "delivered",
            "cancelled"
        ];

        if (!mongoose.Types.ObjectId.isValid(orderId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid order ID"
            });
        }

        const shopowner = await User.findById({
            userId,
            role:"shopowner"
        })
        if(!shopowner){
            console.error("only shopowner can accept order")
        }
        if (!allowedStatuses.includes(orderStatus)) {
            return res.status(400).json({
                success: false,
                message: "Invalid order status"
            });
        }

        const order = await Order.findById(orderId);

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found"
            });
        }

        order.orderStatus = orderStatus;

        await order.save();

        return res.status(200).json({
            success: true,
            message: "Order status updated successfully",
            order
        });

    } catch (error) {
        console.error("Update order status error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update order status"
        });
    }
};
export default {
    bookOrder,
    getMyOrders,
    getOrderById,
    cancelOrder,
    getAllOrders,
    updateOrderStatus
}