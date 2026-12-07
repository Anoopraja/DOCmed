import mongoose from "mongoose";
const orderSchema = new mongoose.Schema(
  {
    // Order status
    orderStatus: {
      type: String,
      enum: [
        "pending",
        "accepted",
        "processing",
        "shipped",
        "delivered",
        "rejected",
        "cancelled"
      ],
      default: "pending"
    },

    // Payment details
    paymentMethod: {
      type: String,
      enum: ["cod", "upi"],
      required: true
    },

    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed", "refunded"],
      default: "pending"
    },

    // One delivery address per order
    deliveryAddress: {
      fullName: {
        type: String,
        required: true
      },
      phone: {
        type: String,
        required: true
      },
      addressLine: {
        type: String,
        required: true
      },
      city: {
        type: String,
        required: true
      },
      state: {
        type: String,
        required: true
      },
      pincode: {
        type: String,
        required: true
      },
      landmark: {
        type: String,
        default: ""
      },
      addressType: {
        type: String,
        enum: ["Home", "Work", "Other"],
        default: "Home"
      }
    },

    // Multiple medicines in one order
    items: [
      {
        productId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Medicine",
          required: true
        },

        itemName: {
          type: String,
          required: true
        },

        quantity: {
          type: Number,
          required: true,
          min: 1
        },

        price: {
          type: Number,
          required: true,
          min: 0
        },

        imageUrl: {
          type: String,
          default: ""
        }
      }
    ],

    subtotalAmount: {
      type: Number,
      required: true,
      min: 0
    },

    deliveryFee: {
      type: Number,
      required: true,
      min: 0,
      default: 0
    },

    // Total order amount, including delivery
    totalAmount: {
      type: Number,
      required: true,
      min: 0
    },

    // Shop owner who received the order
    shopownerId:{
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    // User who placed the order
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    }
  },
  {
    timestamps: true
  }
);

const Order = mongoose.model("Order", orderSchema);

export default Order;
