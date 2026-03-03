const SERPER_API_KEY = "dbdd0f0bbd977de9c3d12239ca487d1ae67e9152";
const SERPER_ENDPOINT = "https://google.serper.dev/search";

const BACKGROUNDS = [
    "images/background1.jpg",
    "images/background2.jpg",
    "images/background3.jpg"
];

let bgIndex = 0;

function showResults() {
    $("#searchResults").css("visibility", "visible");
}

function showTimeDiv() {
    $("#time").css("visibility", "visible");
}

function formatTime(dateObj) {
    const hh = String(dateObj.getHours()).padStart(2, "0");
    const mm = String(dateObj.getMinutes()).padStart(2, "0");
    return `${hh}:${mm}`;
}

async function serperSearch(query) {
    const encodedQuery = encodeURIComponent(query);
    const url = `${SERPER_ENDPOINT}?q=${encodedQuery}&apiKey=${SERPER_API_KEY}`;

    const response = await fetch(url, { method: "GET" });

    if (!response.ok) {
        throw new Error("Search request failed.");
    }

    return await response.json();
}


function renderResults(data) {

    const kg = data.knowledgeGraph;
    const organic = Array.isArray(data.organic) ? data.organic : [];
    const paa = Array.isArray(data.peopleAlsoAsk) ? data.peopleAlsoAsk : [];
    const related = Array.isArray(data.relatedSearches) ? data.relatedSearches : [];

    let html = `<div class="resultsGrid">`;

    if (kg) {
        html += `
        <div class="block">
            <h2>Knowledge Graph</h2>
            <div class="resultTitle">${kg.title || ""}</div>
            <div class="resultSnippet">${kg.description || ""}</div>
            ${kg.website ? `<div class="resultLink">${kg.website}</div>` : ""}
        </div>
        `;
    }

    html += `
    <div class="block">
        <h2>Results</h2>
    `;

    if (organic.length === 0) {
        html += `<div>No results found.</div>`;
    } else {
        organic.forEach(result => {
            html += `
            <div class="resultItem">
                <div class="resultTitle">
                    <a href="${result.link}" target="_blank">${result.title}</a>
                </div>
                <div class="resultLink">${result.link}</div>
                <div class="resultSnippet">${result.snippet || ""}</div>
            </div>
            `;
        });
    }

    html += `</div>`;

    html += `
    <div class="block">
        <h2>People Also Ask</h2>
    `;

    if (paa.length === 0) {
        html += `<div>No questions found.</div>`;
    } else {
        html += `<div class="pillWrap">`;
        paa.forEach(q => {
            html += `<div class="pill">${q.question}</div>`;
        });
        html += `</div>`;
    }

    html += `</div>`;

    html += `
    <div class="block">
        <h2>Related Searches</h2>
    `;

    if (related.length === 0) {
        html += `<div>No related searches found.</div>`;
    } else {
        html += `<div class="pillWrap">`;
        related.forEach(r => {
            html += `<div class="pill">${r.query}</div>`;
        });
        html += `</div>`;
    }

    html += `</div>`;

    html += `</div>`;

    showResults();
    $("#searchResults").html(html);
}

function cycleBackground() {
    bgIndex = (bgIndex + 1) % BACKGROUNDS.length;
    document.body.style.backgroundImage = `url("${BACKGROUNDS[bgIndex]}")`;
}


function showCurrentTimeDialog() {

    const now = new Date();
    const timeFormatted = formatTime(now);

    $("#time").html(`<p>Current time: <strong>${timeFormatted}</strong></p>`);
    showTimeDiv();

    $("#time").dialog({
        modal: true,
        title: "Current Time",
        width: 300,
        draggable: true,
        resizable: false
    });
}

async function feelingLucky(query) {
    const data = await serperSearch(query);
    const organic = Array.isArray(data.organic) ? data.organic : [];

    if (organic.length > 0 && organic[0].link) {
        window.location.href = organic[0].link;
    } else {
        renderResults(data);
    }
}


$(document).ready(function () {

    $("#brand").on("click", cycleBackground);

    $("#searchBtn").on("click", async function () {
        const query = $("#query").val().trim();
        if (!query) return;

        try {
            const data = await serperSearch(query);
            renderResults(data);
        } catch (error) {
            console.error(error);
        }
    });

    $("#query").on("keydown", function (e) {
        if (e.key === "Enter") {
            $("#searchBtn").click();
        }
    });

    $("#timeBtn").on("click", showCurrentTimeDialog);

    $("#luckyBtn").on("click", async function () {
        const query = $("#query").val().trim();
        if (!query) return;

        try {
            await feelingLucky(query);
        } catch (error) {
            console.error(error);
        }
    });
});