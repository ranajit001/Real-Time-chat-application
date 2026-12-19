import { UserModel } from '../models/user.model.js';
import argon2 from 'argon2';
import jwt from 'jsonwebtoken';
import sendEmail from '../configs/sendEmail.js';
import dotnv from 'dotenv';
import cloudinary from '../configs/cloudinary.js';
dotnv.config()

import path from 'path';
import { fileURLToPath } from "url";

import { createOtp } from './otp.controller.js';


const generateToken = (user) => jwt.sign({_id:user._id,username:user.username, email: user.email, role:user.role }, process.env.JWT_SECRET);


//signup
const register = async (req, res) => {
    try {

    const { name, email, username, password, profilePic} = req.body;
        const findUser = await UserModel.findOne({email:email})
        if(findUser) return res.status(400).json({ message: 'user already exists' });

         const hash = await argon2.hash(password);   
        const user = await UserModel.create({  // Create user with hashed password
            name, 
            username,
            email, 
            password: hash,
            profilePic: profilePic || "",
        });

            //passing email to otp creator to create OTP and send via email
        try {
            const response = await createOtp(email);
            res.status(201).json({response});
        } catch (error) {
            // The email failed, so delete the new account. Then the user can sign up again.
            await UserModel.findByIdAndDelete(user._id);
            res.status(500).json({ message: "We couldn't send the code. Please sign up again." });
        }

    } catch (error) {
        console.error(`Error from user signup:`, error);

        if (error.name === "ValidationError") {
            // Extract validation errors and send to frontend
            const validationErrors = Object.values(error.errors).map(err => err.message);
            return res.status(400).json({ message: "Minimum length required...", errors: validationErrors });
        }
    
        if (error.code === 11000) {
            // Handle duplicate key error (unique fields like email/username)
            const field = Object.keys(error.keyPattern)[0];
            return res.status(400).json({ message: `The ${field} is already taken.` });
        }
    
        // Generic error response
        res.status(500).json({ message: "Internal server error" });
    }
    
};




//login
const login = async (req, res) => {
    try {
        const { usernameOrEmail, password } = req.body;

        const user = await UserModel.findOne({
            $or: [
                { email: usernameOrEmail },
                { username: usernameOrEmail }
            ]
        });
        if (!user) return res.status(404).json({ message: "User not found..." });

        const verify = await argon2.verify(user.password, password);
        if (!verify) return res.status(401).json({ message: "Invalid credentials" });

        res.status(200).json(generate_Credentials(user));
    } catch (error) {
        console.error("Error in User login:", error);
        res.status(500).json({ message: "Internal server error" });
    }
};

// What the frontend gets after login. The OTP page also uses it, so the user goes straight to the chat.
export const generate_Credentials = (user) => {
    return {
        name: user.name,
        username: user.username,
        email: user.email,
        profilePic: user.profilePic,
        token: generateToken(user)
    };
};




//generate new acess token if valid refresh token
// const newAcsToken = async (req, res) => {
//     try {
//         // Extract token
//         const refreshToken = req.headers.authorization?.split(' ')[1]; 
//         if (!refreshToken) return res.sendStatus(401); // No token provided

//         // Verify refresh token
//         const decoded = jwt.verify(refreshToken, process.env.JWT_SECRET);
        
//         // Generate new access token
//         const accessToken = generateAccessToken({ id: decoded.userId, role: decoded.role });
//         res.status(200).json({ accessToken });

//     } catch (error) {
//         console.error("Token refresh error:", error.message);

//         if (error.name === "TokenExpiredError") {
//             return res.status(401).json({ message: "Session expired, please log in again" });
//         } else if (error.name === "JsonWebTokenError") {
//             return res.status(401).json({ message: "Invalid token, please log in again" });
//         }

//         res.status(500).json({ message: "Internal server error" });
//     }
// };




//forgot passs token url getting route
// UserRouter.post("/forget_password", UserEmailforPasswordResetToken)


const sendResetEmail =   async (req, res) => {
    try {
        const { emailOrUsername } = req.body;

        // Check if the email exists
        const user = await UserModel.findOne({ $or: [ { email:emailOrUsername}, {username:emailOrUsername}]});

        if (!user) {
            return res.status(404).send("User with this email or Username does not exist");
        }

        // Generate reset token (valid for 20 minutes)
        const resetToken = jwt.sign({id:user._id, email: user.email, role:user.role },process.env.JWT_SECRET, {expiresIn: "10m"});

        // Address of this backend, so the link opens the same server that sent it
        const backendUrl = process.env.BACKEND_URL?.trim().replace(/\/$/, "");
        if (!backendUrl) throw new Error("BACKEND_URL is missing in .env");
        const resetLink = `${backendUrl}/users/reset_password/${resetToken}`;
        await sendEmail(
            user.email,
            "Password Reset Request",
            `<p>Click <a href="${resetLink}">here</a> to reset your password.</p><p>This link works for 10 minutes.</p>`
        );

        res.status(200).json({message:"Password reset link sent to your email."});
    } catch (error) {
        console.error("Error in forget_password:", error.message);
        res.status(500).json({message:"Internal server error."});
    }
};



// // this will be shown to clien after clicking on the email sended limk 
// // BROWSER is always GET req
//     //GET req
// UserRouter.get("/reset_password/:token",UserPasswoedResetWebPage);
// Manually define __dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const newPassget = (req, res) => {
    let token = req.params.token;
    const filePath = path.join(__dirname, "../public/ResetPassword.html");
    res.sendFile(filePath);
};




//   new pasword capturing route
const newPassPost = async (req, res) => {
    // Extract new password from request body
    const { password } = req.body;

    try {
        const token = req.params.token; // Ensure token is passed in the request URL
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Hash the new password using Argon2
        const hashPass = await argon2.hash(password);

        // Update user password in the database
        const updatedUser = await UserModel.findOneAndUpdate(
            { email: decoded.email }, // Email from decoded token
            { password: hashPass },
            { new: true }
        );

        if (updatedUser) {
            // The reset page sends the user here; without FRONTEND_URL it only shows a message
            const frontendUrl = process.env.FRONTEND_URL?.trim().replace(/\/$/, "");
            return res.status(200).json({
                message: "Password reset successful! Please login.",
                loginUrl: frontendUrl ? `${frontendUrl}/login` : null,
            });
        } else {
            return res.status(404).json({ message: "User not found. Please try again later." });
        }

    } catch (error) {
        console.error(error.message);
        return res.status(500).json({ message: "Internal Server Error", error: error.message });
    }
};


//profile image updating route
const updateProfileImag = async(req,res)=>{
    try {
        const {profilePic} = req.body;
        const email = req.body.email;

        if(!profilePic)
                return res.status(400).send('Profile pic is required...');

        const uploadResponse = await cloudinary.uploader.upload(profilePic);
        const updatedUser = await UserModel.findOneAndUpdate(
            { email },  //searching citeria
           {profilePic:uploadResponse.secure_url},  //have o update
            { new: true } // gives updated response
        );

        res.status(200).send(updatedUser)
    } catch (e) {
        console.log('error in update profile controller',e);
        res.status(400).send('server error...')
    }
}





  export {
    register,
    login,
    sendResetEmail,
    newPassget,
    newPassPost,
    updateProfileImag
};