import mongoose from "mongoose";

import Order from "../model/order.model.js";
import Medicine from "../model/product.model.js";
import User from "../model/user.model.js";



export const bookOrder = async (req, res) => {
    try {
        const userId = req.user.userId;

        if (!userId) {
            return res.status(400).json({
                success: false,
                message: "userId is required for testing"
            });
        }
        const {
            items,
            deliveryAddress,
            paymentMethod
        } = req.body;

        // Validate items
        if (!Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Please add medicines to your order"
            });
        }

        // Validate payment method
        if (!["cod", "upi"].includes(paymentMethod)) {
            return res.status(400).json({
                success: false,
                message: "Invalid payment method"
            });
        }

        // Validate delivery address
        const requiredFields = [
            "fullName",
            "phone",
            "addressLine",
            "city",
            "state",
            "pincode"
        ];

        if (!deliveryAddress) {
            return res.status(400).json({
                success: false,
                message: "Delivery address is required"
            });
        }

        for (const field of requiredFields) {
            if (!deliveryAddress[field]) {
                return res.status(400).json({
                    success: false,
                    message: `${field} is required`
                });
            }
        }

        // Verify user
        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        let orderItems = [];
        let totalAmount = 0;

        // Validate and fetch medicines
        for (const item of items) {
            const { productId, quantity } = item;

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

            const medicine = await Medicine.findById(productId);

            if (!medicine || medicine.isDiscontinued === true) {
                return res.status(404).json({
                    success: false,
                    message: "Medicine not found or discontinued"
                });
            }

            // Actual medicine dataset price field
            const price = Number(medicine["price(₹)"]);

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
                imageUrl: medicine.imageUrl || ""
            });

            totalAmount += price * quantity;
        }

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

            paymentMethod,
            paymentStatus: "pending",
            totalAmount: Number(totalAmount.toFixed(2))
        });

        return res.status(201).json({
            success: true,
            message: "Order placed successfully",
            order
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
        const userId = req.user.userId;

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
        const userId = req.user.userId;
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
        const userId = req.user.userId;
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