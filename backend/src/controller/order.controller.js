
import Order from "../models/orderModel.js";
import Medicine from "../models/medicineModel.js";
import User from "../models/userModel.js";

// =====================================
// 1. BOOK ORDER
// =====================================

export const bookOrder = async (req, res) => {
  try {
    const userId = req.user.userId;

    const {
      items,
      deliveryAddress,
      paymentMethod
    } = req.body;

    // Validate request
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please add products to your order"
      });
    }

    if (!deliveryAddress || !paymentMethod) {
      return res.status(400).json({
        success: false,
        message: "Delivery address and payment method are required"
      });
    }

    if (!["cod", "upi"].includes(paymentMethod)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment method"
      });
    }

    // Validate delivery address
    const requiredAddressFields = [
      "fullName",
      "phone",
      "addressLine",
      "city",
      "state",
      "pincode"
    ];

    for (const field of requiredAddressFields) {
      if (!deliveryAddress[field]) {
        return res.status(400).json({
          success: false,
          message: `${field} is required in delivery address`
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

    // Fetch medicines and calculate price on backend
    for (const item of items) {
      const { productId, quantity } = item;

      if (
        !productId ||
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
          message: "Medicine not found or unavailable"
        });
      }

      const price = Number(medicine.price);

      if (!Number.isFinite(price) || price < 0) {
        return res.status(400).json({
          success: false,
          message: `Invalid price for ${medicine.name}`
        });
      }

      orderItems.push({
        productId: medicine._id,
        itemName: medicine.name,
        quantity,
        price,
        imageUrl: medicine.image || ""
      });

      totalAmount += price * quantity;
    }

    // Create one order with multiple medicines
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
      totalAmount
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


// =====================================
// 2. GET MY ORDERS
// =====================================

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
      message: "Failed to fetch orders"
    });
  }
};


// =====================================
// 3. GET SINGLE ORDER
// =====================================

export const getOrderById = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { orderId } = req.params;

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


// =====================================
// 4. CANCEL ORDER
// =====================================

export const cancelOrder = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { orderId } = req.params;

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


// =====================================
// 5. GET ALL ORDERS (ADMIN)
// =====================================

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
      message: "Failed to fetch all orders"
    });
  }
};


// =====================================
// 6. UPDATE ORDER STATUS (ADMIN)
// =====================================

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
