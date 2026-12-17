const topic = location.hash.slice(1);
const clips = ["rose", "super-gg", "money-gun", "galaxy"];
const audio = Object.fromEntries(clips.map(name => {
    const player = new Audio("audio/" + name + ".mp3");
    player.preload = "auto";
    player.volume = 0.65;
    return [name, player];
}));
const recent = new Set();
if (/^ttfeed-[a-z0-9]{32}$/.test(topic)) {
    const stream = new EventSource("https://ntfy.sh/" + topic + "/sse");
    stream.onmessage = event => {
        try {
            const notification = JSON.parse(event.data);
            if (notification.event !== "message" ||
                !Object.hasOwn(audio, notification.message) ||
                recent.has(notification.id)) return;
            recent.add(notification.id);
            if (recent.size > 128) recent.delete(recent.values().next().value);
            const player = audio[notification.message];
            player.currentTime = 0;
            player.play().catch(error => console.warn("Audio playback:", error.name));
        } catch (error) {
            console.warn("Unable to handle gift audio:", error.name);
        }
    };
}

