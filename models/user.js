const mongoose = require("mongoose");
const passportLocalMongoose = require("passport-local-mongoose");

const Schema = mongoose.Schema;

const UserSchema = new Schema({
  email: {
    type: String,
    required: true,
    unique: true
  },
  role: {
    type: String,
    enum: ["user", "admin"],
    default: "user"
}
});

// This adds username, hash, salt + authenticate(), serializeUser(), deserializeUser()
UserSchema.plugin(passportLocalMongoose);

module.exports = mongoose.model("User", UserSchema);
