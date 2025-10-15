const { createAccountSchema } = require("../validators/accountValidators");

exports.createAccount = async (req, res) => {
  try {
    const { error, value } = createAccountSchema.validate(req.body, {
      abortEarly: false,
    });

    if (error) {
      return res.status(400).json({
        status: "FAILED",
        message: "Validation error",
        errors: error.details.map((err) => err.message),
      });
    }

    const {
      accountName,
      accountNumber,
      customerId,
      initialBalance,
      accountType,
    } = value;

    // Simulate saving to database
    const newAccount = {
      id: Date.now(),
      accountName,
      accountNumber,
      customerId,
      accountType,
      initialBalance,
      createdAt: new Date().toISOString(),
    };

    console.log("New account created:", newAccount);

    // Send success response
    return res.status(201).json({
      status: "SUCCESS",
      message: "Account created successfully",
      data: newAccount,
    });
  } catch (err) {
    console.error("Error creating account:", err);
    return res.status(500).json({
      status: "ERROR",
      message: "Internal server error",
    });
  }
};