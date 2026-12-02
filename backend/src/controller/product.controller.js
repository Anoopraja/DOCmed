import Product from "../model/product.model.js";
import authMiddleware, { requireRole } from "../middleware/auth.middleware.js"





const getAllProduct = async (req, res) => {
  try {
    const totalProducts = await Product.countDocuments();

    const medicines = await Product.find()
      .sort({ _id: -1 })
      .limit(40);

    console.log("Total Products:", totalProducts);
    console.log("Fetched Products:", medicines.length);

    return res.status(200).json({
      success: true,
      totalProducts,
      count: medicines.length,
      data: medicines,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};





const addProduct = async (req, res) => {
    try {
        const {
            id,
            name,
            price,
            isDiscontinued,
            manufacturerName,
            type,
            packSizeLabel,
            shortComposition1,
            shortComposition2,
        } = req.body;

        // Required fields validation
        if (
            !id ||
            !name ||
            price === undefined ||
            !manufacturerName
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required fields",
            });
        }

        // Validate price
        const medicinePrice = Number(price);

        if (!Number.isFinite(medicinePrice) || medicinePrice < 0) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid medicine price",
            });
        }

        // Validate medicine type
        const allowedTypes = [
            "allopathy",
            "ayurvedic",
            "homeopathy",
            "other",
        ];

        if (type && !allowedTypes.includes(type)) {
            return res.status(400).json({
                success: false,
                message: "Invalid medicine type",
            });
        }

        // Check duplicate medicine ID
        const existingMedicine = await Product.findOne({ id });

        if (existingMedicine) {
            return res.status(409).json({
                success: false,
                message: "Medicine already exists",
            });
        }

        // Create medicine
        const medicine = await Product.create({
            id,
            name,
            price: medicinePrice,
            isDiscontinued: isDiscontinued ?? false,
            manufacturerName,
            type: type || "allopathy",
            packSizeLabel,
            shortComposition1,
            shortComposition2,
        });

        return res.status(201).json({
            success: true,
            message: "Medicine added successfully",
            data: medicine,
        });

    } catch (error) {
        console.error("Add Medicine Error:", error);

        return res.status(500).json({
            success: false,
            message: error.message || "Internal Server Error",
        });
    }
};


const searchProduct = async (req, res) => {
  try {
    const { q } = req.query;

    if (typeof q !== "string") {
      return res.status(400).json({
        success: false,
        message: "Search query must be a string",
      });
    }

    const search = q.trim();

    if (search.length < 2) {
      return res.status(200).json({
        success: true,
        count: 0,
        medicines: [],
      });
    }

    const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const searchRegex = new RegExp(escapedSearch, "i");

    const medicines = await Product.find({
      isDiscontinued: { $ne: true },
      $or: [
        { name: searchRegex },
        { manufacturerName: searchRegex },
        { shortComposition1: searchRegex },
        { shortComposition2: searchRegex },
      ],
    })
      .limit(20)
      .lean();

    return res.status(200).json({
      success: true,
      count: medicines.length,
      medicines,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


export { getAllProduct, addProduct, searchProduct };