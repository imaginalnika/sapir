/*:
 * @target MZ
 * @plugindesc Voice detection with ring visualization
 * @author sapir
 */
(() => {
    let audioContext, analyser, source, timeDomainData;
    let listening = false;
    let rmsLevel = 0;
    let smoothedLevel = 0;
    let dot = null;
    let debugUI = null;

    async function startMic() {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        audioContext = new AudioContext();
        analyser = audioContext.createAnalyser();
        analyser.fftSize = 256;
        timeDomainData = new Uint8Array(analyser.fftSize);
        source = audioContext.createMediaStreamSource(stream);
        source.connect(analyser);
        listening = true;
        console.log("[VoiceDetect] Microphone active");
        createDebugUI();
        checkLevel();
    }

    function createDebugUI() {
        debugUI = document.createElement("div");
        debugUI.style.cssText = "position:fixed;top:10px;right:10px;background:rgba(0,0,0,0.7);color:white;padding:10px;font-size:14px;font-family:monospace;z-index:9999;";
        document.body.appendChild(debugUI);
    }

    function updateDebugUI() {
        if (debugUI) {
            const range = getTileRange();
            debugUI.innerHTML = `RMS: ${rmsLevel.toFixed(1)}<br>Smooth: ${smoothedLevel.toFixed(1)}<br>Range: ${range.toFixed(1)} tiles`;
        }
    }

    function checkLevel() {
        if (!listening) return;
        analyser.getByteTimeDomainData(timeDomainData);
        let sum = 0;
        for (let i = 0; i < timeDomainData.length; i++) {
            const v = (timeDomainData[i] - 128) / 128;
            sum += v * v;
        }
        rmsLevel = Math.sqrt(sum / timeDomainData.length) * 100;
        smoothedLevel += (rmsLevel - smoothedLevel) * 0.02;
        requestAnimationFrame(checkLevel);
    }

    function getTileRange() {
        return Math.min(Math.max(Math.log(smoothedLevel) * 1.6, 0), 12);
    }

    document.addEventListener("keydown", () => {
        if (!listening) startMic().catch(err => console.error("[VoiceDetect]", err));
    }, { once: true });

    const dirToAngle = { 2: Math.PI/2, 4: Math.PI, 6: 0, 8: -Math.PI/2 };

    // Create cone sprite
    const _Spriteset_Map_createCharacters = Spriteset_Map.prototype.createCharacters;
    Spriteset_Map.prototype.createCharacters = function() {
        _Spriteset_Map_createCharacters.call(this);
        dot = new Sprite(new Bitmap(100, 100));
        const ctx = dot.bitmap.context;
        ctx.strokeStyle = "#ff4444";
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.arc(50, 50, 40, -Math.PI/9, Math.PI/9);
        ctx.stroke();
        dot.anchor.set(0.5, 0.5);
        dot.scale.set(0, 0);
        this._tilemap.addChild(dot);
    };

    // Update cone position, size, and rotation
    const _Spriteset_Map_update = Spriteset_Map.prototype.update;
    Spriteset_Map.prototype.update = function() {
        _Spriteset_Map_update.call(this);
        updateDebugUI();
        if (dot && $gamePlayer) {
            dot.x = $gamePlayer.screenX();
            dot.y = $gamePlayer.screenY() - 24;
            dot.rotation = dirToAngle[$gamePlayer.direction()];
            const range = getTileRange();
            const scale = range > 0 ? range * 1.6 : 0;
            dot.scale.set(scale, scale);
        }
    };
})();
