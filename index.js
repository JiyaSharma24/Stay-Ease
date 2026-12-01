 if(process.env.NODE_ENV !== "production"){
   require('dotenv').config();
 }
 console.log("Loaded env file:", require("path").resolve(".env"));
console.log("CLOUD_NAME:", !!process.env.CLOUD_NAME);
console.log("CLOUD_KEY:", !!process.env.CLOUD_KEY);
console.log("CLOUD_SECRET:", !!process.env.CLOUD_SECRET);

const express = require( 'express');
const app= express();
const mongoose = require('mongoose');
const path = require("path");


const ejs= require("ejs-mate"); 
const methodOverride=  require("method-override");
const listingsRouter= require("./routes/listing");
const reviewRouter= require ("./routes/review");
const userRouter= require ("./routes/user");
const session = require('express-session');
const MongoStore = require('connect-mongo');


const  flash= require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local").Strategy;
const User= require("./models/user");

const dburl = process.env.MONGO_URL;
main()

.then(()=>{
  
console.log(" connected to db");})
.catch((err)=>{
    console.log (err);
});

async function main() {
  await mongoose.connect(dburl);
   
}

app.set("view engine","ejs");
app.set("views", path.join(__dirname,"views"));
app.use(express.urlencoded({extended:true }));
app.engine("ejs",ejs);
app.use(methodOverride('_method'));
app.use(express.static(path.join(__dirname,"public")));

const store=MongoStore.create({
    mongoUrl:dburl,
    crypto: {
    secret: process.env.SECRET,
  },
  touchAfter:24*3600,
});
store.on("error",()=>{
    console.log("error in mongo Session store",err);
});
const sessionOption ={
    store,
    secret:process.env.SECRET,
    resave:false,
    saveUninitialized: true,
   cookie: {
    httpOnly: true,
    sameSite: "lax"
}
}

app.use(session(sessionOption));
app.use(flash());

app.use(passport.initialize());
app.use(passport.session());

passport.use(new LocalStrategy(User.authenticate())); 
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

 app.use((req, res, next) => {
  res.locals.currUser = req.user; // or whatever you're using to store the logged-in user
  next();
});
// Show Jai Siya Ram only once per browser session
app.use((req, res, next) => {

    res.locals.showWelcomeGreeting = false;

    // Don't mark the greeting as shown on the homepage redirect
    if (
        req.method === "GET" &&
        req.path !== "/" &&
        !req.session.welcomeGreetingShown
    ) {
        res.locals.showWelcomeGreeting = true;
        req.session.welcomeGreetingShown = true;
    }

    next();
});
app.use((req,res,next)=>{
    res.locals.success = req.flash("success");
     res.locals.error = req.flash("error");
    console.log(res.locals.success);
    next();
})


app.use("/listings",listingsRouter);
app.use("/listings/:id/reviews", reviewRouter);
app.use("/", userRouter);
  app.get("/", (req, res) => {
    res.redirect("/listings");
});


  
 
const port = process.env.PORT ||3000;
app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});