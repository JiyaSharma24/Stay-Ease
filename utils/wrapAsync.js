module.exports = (fn) => {
    return (req, res, next) => {
        if (typeof fn !== "function") {
            throw new Error("wrapAsync received a non-function!");
        }

        Promise.resolve(fn(req, res, next)).catch(next);
    };
};