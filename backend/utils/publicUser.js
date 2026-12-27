// The only user fields that are ever sent to the browser
module.exports = (user) => ({
    id: user._id,
    firstname: user.firstname,
    lastname: user.lastname,
    email: user.email,
    contact: user.contact,
    imageUrl: user.imageUrl,
    phoneVerified: user.phoneVerified,
    role: user.role,
    wishlist: (user.wishlist || []).map(String),
    createdAt: user.createdAt,
});
