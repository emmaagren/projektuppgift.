// Denna fil ska innehålla din lösning till uppgiften (moment 5).

"use strict";

/*  Delar till ej obligatorisk funktionalitet, som kan ge poäng för högre betyg
*   Radera rader för funktioner du vill visa på webbsidan. */

/* Här under börjar du skriva din JavaScript-kod */

/*
Projektuppgift modul 5.
av Emma Ågren, emag2500.
*/

//Element från HTML.
const mainNavlist = document.getElementById("mainnavlist");
const info = document.getElementById("info");
const numRowsInput = document.getElementById("numrows");
const playChannelSelect = document.getElementById("playchannel");
const playButton = document.getElementById("playbutton");
const radioPlayerDiv = document.getElementById("radioplayer");

//Globala variabler.
let channels = [];

//Funktion för att hämta kanaler.
async function fetchChannels() {
    try {
        const response = await fetch("https://api.sr.se/api/v2/channels?format=json");
        const data = await response.json();
        channels = data.channels;

        renderChannelMenu();
        renderPlayChannelSelect();
    } catch (error) {
        console.error("Fel vid hämtning av kanaler:", error);
        info.innerHTML = "<p class=`error`>Kunde inte hämta kanaler.</p>";
    }
}

//Visa kanaler i vänstermenyn.
function renderChannelMenu() {
    mainNavlist.innerHTML = "";

    const maxChannels = parseInt(numRowsInput.value) || 10;
    const channelsToShow = channels.slice(0, maxChannels);

    channelsToShow.forEach(channel => {
        const li = document.createElement("li");
        li.textContent = channel.name;
        li.title = channel.tagline || "ingen beskrivning";

        li.addEventListener("click", () => fetchSchedule(channel.id));
        mainNavlist.appendChild(li);
    });
}

//Visa kanaler i drop-down select-box.
function renderPlayChannelSelect() {
    playChannelSelect.innerHTML = "";

    channels.forEach(channel => {
        const option = document.createElement("option");
        option.value = channel.id;
        option.textContent = channel.name;
        playChannelSelect.appendChild(option);
    });
}

//Hämta och visa tablå.
async function fetchSchedule(channelId) {
    try {
        const today = new Date().toISOString().split("T")[0];

        const response = await fetch(
            `https://api.sr.se/api/v2/scheduledepisodes?channelid=${channelId}&date=${today}&format=json&size=100`
        );

        const data = await response.json();
        const nowUtc = Date.now();

        const upcoming = data.schedule.filter(ep => {
            const startUtc = parseInt(ep.starttimeutc.substr(6));
            return startUtc > nowUtc;
        });

        info.innerHTML = "<h3>Kommande program</h3>";

        if (upcoming.length === 0) {
            info.innerHTML += "<p>Inga kommande program idag.</p>";
            return;
        }

        const ul = document.createElement("ul");

        upcoming.forEach(ep => {
            const li = document.createElement("li");
            const article =document.createElement("article");

            const startTime = new Date(parseInt(ep.starttimeutc.substr(6)))
                .toLocaleTimeString("sv-SE", { hour: "2-digit", minute: "2-digit" });

            const endTime = new Date(parseInt(ep.endtimeutc.substr(6)))
                .toLocaleTimeString("sv-SE", { hour: "2-digit", minute: "2-digit" });

            article.innerHTML = `
            <h3>${ep.title}</h3>
            <h4>${ep.subtitle || ""}</h4>
            <h5>${startTime} - ${endTime}</h5>
            <p>${ep.description || "Ingen beskrivning tillgänglig."}</p>
        `;

            li.appendChild(article);
            ul.appendChild(li);
        });

        info.appendChild(ul);

    } catch (error) {
        console.error("Fel vid hämtning av tablån:", error);
        info.innerHTML = "<p class='error'>Kunde inte hämta tablån.</p>";
    }
}

//Spela vald radiokanal.
function playSelectedChannel() {
    const selectedChannelId = playChannelSelect.value;
    const channel = channels.find(c => c.id == selectedChannelId);

    if (!channel || !channel.liveaudio) return;

    const streamUrl = channel.liveaudio.url;

    radioPlayerDiv.innerHTML = `
    <audio controls autoplay>
        <source src="${streamUrl}" type="audio/mpeg">
        Din webbläsare stödjer inte ljuduppspelning.
    </audio>
    <p>Spelar: ${channel.name}</p>
    `;
}

//Event listeners.
numRowsInput.addEventListener("change", renderChannelMenu);
playButton.addEventListener("click", playSelectedChannel);

//Kör koden.
document.addEventListener("DOMContentLoaded", fetchChannels);