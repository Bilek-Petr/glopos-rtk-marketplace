/* Landing marks the moment it hands over to Browse, so Browse can continue the animation
   (header unfolds, panel follows quickly) instead of starting cold. A timestamp, not a flag,
   so it stays correct when React runs an initialiser twice in development. */
let leftLandingAt = 0;
export const markLeavingLanding = () => {
  leftLandingAt = Date.now();
};
export const cameFromLanding = () => Date.now() - leftLandingAt < 2500;
