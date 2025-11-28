/*:
 * @target MZ
 * @plugindesc Adds WASD and Dvorak (,aoe) movement keys
 * @author sapir
 */
(() => {
    // WASD (QWERTY)
    Input.keyMapper[87] = "up";    // W
    Input.keyMapper[65] = "left";  // A
    Input.keyMapper[83] = "down";  // S
    Input.keyMapper[68] = "right"; // D
    // ,AOE (Dvorak)
    Input.keyMapper[188] = "up";   // ,
    Input.keyMapper[79] = "down";  // O
    Input.keyMapper[69] = "right"; // E
})();
