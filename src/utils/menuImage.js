// Most menu art is in images that everyone shares. Someone who isn't in those has
// an image of their own
export const getMenuImage = ({ menuImage }, sharedImage) =>
  menuImage ? document.querySelector(`img[alt="${menuImage}"]`) : sharedImage;
