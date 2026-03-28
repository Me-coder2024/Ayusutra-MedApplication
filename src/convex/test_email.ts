import { mutation } from "./_generated/server";
import { v } from "convex/values";
import axios from "axios";

export const testEmailService = mutation({
  args: {
    email: v.string(),
    testOtp: v.string(),
  },
  handler: async (ctx, args) => {
    try {
      console.log("Testing email service...");
      console.log("Email:", args.email);
      console.log("Test OTP:", args.testOtp);
      
      const response = await axios.post(
        "https://email.vly.ai/send_otp",
        {
          to: args.email,
          otp: args.testOtp,
          appName: "AyurSutra Platform Test",
        },
        {
          headers: {
            "x-api-key": "vlytothemoon2025",
          },
        },
      );
      
      console.log("Email service response:", response.status, response.data);
      
      return {
        success: true,
        status: response.status,
        data: response.data,
        message: "Email sent successfully"
      };
      
    } catch (error: any) {
      console.error("Email service error:", error);
      
      return {
        success: false,
        error: error.message,
        response: error.response?.data,
        status: error.response?.status,
      };
    }
  },
});
