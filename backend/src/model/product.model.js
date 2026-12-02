import mongoose from "mongoose";

const medicineSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true,
      unique: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },

    price: {
      type: Number,
      required: true,
    },

    isDiscontinued: {
      type: Boolean,
      default: false,
    },

    manufacturerName: {
      type: String,
      required: true,
      trim: true,
    },

    type: {
      type: String,
      enum: ["allopathy", "ayurvedic", "homeopathy", "other"],
      default: "allopathy",
    },

    packSizeLabel: {
      type: String,
      trim: true,
    },

    shortComposition1: {
      type: String,
      trim: true,
    },

    shortComposition2: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// Indexing
medicineSchema.index({ name: 1 });
medicineSchema.index({ manufacturerName: 1 });
medicineSchema.index({ shortComposition1: 1 });
medicineSchema.index({ shortComposition2: 1 });

medicineSchema.index({
  isDiscontinued: 1,
  name: 1,
});

const Medicine = mongoose.model("Medicine", medicineSchema);

export default Medicine;
