const monthYear = document.getElementById("monthYear");
const calendarDays = document.getElementById("calendarDays");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const todayBtn = document.getElementById("todayBtn");

const selectedDateText = document.getElementById("selectedDate");
const eventInput = document.getElementById("eventInput");
const eventCategory = document.getElementById("eventCategory");
const addEventBtn = document.getElementById("addEventBtn");
const eventList = document.getElementById("eventList");

let currentDate = new Date();
let selectedDate = null;
let calendarType = "gregorian";

let events = JSON.parse(localStorage.getItem("calendarEvents") || "{}");

function saveEvents() {
    localStorage.setItem("calendarEvents", JSON.stringify(events));
}

// Ethiopian month names
const ethiopianMonths = [
    "መስከረም", "ጥቅምት", "ኅዳር", "ታኅሣሥ", "ጥር", "የካቲት",
    "መጋቢት", "ሚያዝያ", "ግንቦት", "ሰኔ", "ሐምሌ", "ነሐሴ", "ጳጉሜ"
];

// Convert numbers to Geez
function toGeezNumber(number) {
    const ones = ["", "፩", "፪", "፫", "፬", "፭", "፮", "፯", "፰", "፱"];
    const tens = ["", "፲", "፳", "፴", "፵", "፶", "፷", "፸", "፹", "፺"];

    if (number < 1 || number > 99) return number;
    return tens[Math.floor(number / 10)] + ones[number % 10];
}

// Check if Ethiopian year is a leap year (ጳጉሜ 6)
function isEthiopianLeapYear(ethYear) {
    return (ethYear + 1) % 4 === 0;
}

// Get Ethiopian date from a Gregorian Date object
function getEthiopianDate(date) {
    const formatter = new Intl.DateTimeFormat("en-u-ca-ethiopic", {
        day: "numeric",
        month: "numeric",
        year: "numeric",
        timeZone: "Africa/Addis_Ababa"
    });

    const parts = formatter.formatToParts(date);
    return {
        day: Number(parts.find(p => p.type === "day").value),
        month: Number(parts.find(p => p.type === "month").value),
        year: Number(parts.find(p => p.type === "year").value)
    };
}

// Find which day of the week (0=Sun, 1=Mon...) an Ethiopian month starts on
function getEthiopianMonthStartWeekday(ethYear, ethMonth) {
    const gregYear = ethYear + 7;
    const meskerem1Day = isEthiopianLeapYear(ethYear - 1) ? 12 : 11;
    const daysSinceMeskerem1 = (ethMonth - 1) * 30;
    const monthStartGreg = new Date(gregYear, 8, meskerem1Day + daysSinceMeskerem1);
    return monthStartGreg.getDay();
}

// Today's keys for highlighting "Today" in lavender
const realToday = new Date();
const todayGregKey = realToday.getFullYear() + "-" + (realToday.getMonth() + 1) + "-" + realToday.getDate();
const todayEthObj = getEthiopianDate(realToday);
const todayEthKey = "E-" + todayEthObj.year + "-" + todayEthObj.month + "-" + todayEthObj.day;

let currentEthYear = todayEthObj.year;
let currentEthMonth = todayEthObj.month;

// Translations for both calendars
const translations = {
    gregorian: {
        title: "My Personal Calendar",
        subtitle: "Organize your days, remember your moments.",
        dayNames: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
        events: "My Events",
        selectedDate: "Select a date to add an event.",
        eventsFor: "Events for ",
        categories: ["Personal", "Study", "Work", "Other"],
        eventPlaceholder: "Enter your event",
        add: "Add Event",
        edit: "Edit",
        delete: "Delete",
        mood: "My Daily Mood 💜",
        moodQuestion: "How are you feeling today?",
        moodDefault: "Choose your mood.",
        moodSavedPrefix: "Your mood today: ",
        moods: { Happy: "Happy", Excited: "Excited", Calm: "Calm", Sad: "Sad", Tired: "Tired" },
        memory: "✨ Memory of the Day",
        memoryQuestion: "What special moment do you want to remember?",
        memoryPlaceholder: "Write your memory here...",
        save: "Save Memory",
        memorySaved: "Your memory is saved 💜",
        memoryEmpty: "No memory saved for this date yet.",
        savedMemoriesTitle: "Saved Memories",
        searchPlaceholder: "Search saved memories...",
        noMemoriesFound: "No matching memories found.",
        footer: "© 2026 My Personal Calendar",
        todayBtn:"today",
    },
    ethiopian: {
        title: "የግል የቀን መቁጠሪያዬ",
        subtitle: "ቀናትሽን አደራጂ፣ መልካም ትዝታዎችሽን አስታውሺ።",
        dayNames: ["እሁድ", "ሰኞ", "ማክሰኞ", "ረቡዕ", "ሐሙስ", "ዓርብ", "ቅዳሜ"],
        events: "የቀን እቅዶች",
        selectedDate: "እቅድ ለመጨመር ቀን ምረጪ።",
        eventsFor: "የተመረጠው ቀን፡ ",
        categories: ["የግል", "ትምህርት", "ስራ", "ሌላ"],
        eventPlaceholder: "እቅድሽን እዚህ ጻፊ...",
        add: "እቅድ ጨምሪ",
        edit: "አስተካክል",
        delete: "ሰርዝ",
        mood: "የዕለቱ ስሜቴ 💜",
        moodQuestion: "ዛሬ ምን ይሰማሻል?",
        moodDefault: "ስሜትሽን ምረጪ።",
        moodSavedPrefix: "የዛሬ ስሜትሽ፡ ",
        moods: { Happy: "ደስተኛ", Excited: "በጣም ደስተኛ", Calm: "የተረጋጋ", Sad: "የተከፋ", Tired: "የደከመ" },
        memory: "✨ የዕለቱ ትዝታ",
        memoryQuestion: "ማስታወስ የምትፈልጊው ልዩ ቅጽበት ምንድነው?",
        memoryPlaceholder: "ትዝታሽን እዚህ ጻፊ...",
        save: "ትዝታውን አስቀምጪ",
        memorySaved: "ትዝታሽ ተቀምጧል 💜",
        memoryEmpty: "ለዚህ ቀን የተቀመጠ ትዝታ የለም።",
        savedMemoriesTitle: "የተቀመጡ ትዝታዎች",
        searchPlaceholder: "ትዝታዎችን እዚህ ፈልጊ...",
        noMemoriesFound: "ምንም የሚመሳሰል ትዝታ አልተገኘም።",
        footer: "© 2019 የግል የቀን መቁጠሪያዬ",
        todayBtn:"ዛሬ "
    }
};

function updateLanguage() {
    const t = translations[calendarType];

    document.getElementById("mainTitle").textContent = t.title;
    document.getElementById("mainSubtitle").textContent = t.subtitle;

    const dayNameDivs = document.querySelectorAll(".day-name");
    dayNameDivs.forEach((div, index) => {
        div.textContent = t.dayNames[index];
    });

    document.getElementById("eventSectionTitle").textContent = t.events;
    selectedDateText.textContent = selectedDate ? (t.eventsFor + selectedDate) : t.selectedDate;
    eventInput.placeholder = t.eventPlaceholder;
    addEventBtn.textContent = t.add;
    if (todayBtn) todayBtn.textContent = t.todayBtn;

    const options = eventCategory.querySelectorAll("option");
    options.forEach((opt, index) => {
        opt.textContent = t.categories[index];
    });

    document.getElementById("moodSectionTitle").textContent = t.mood;
    document.getElementById("moodSectionSubtitle").textContent = t.moodQuestion;
    updateMoodDisplay();

    document.getElementById("memorySectionTitle").textContent = t.memory;
    document.getElementById("memorySectionSubtitle").textContent = t.memoryQuestion;
    memoryInput.placeholder = t.memoryPlaceholder;
    document.getElementById("saveMemoryBtn").textContent = t.save;
    document.getElementById("savedMemoriesTitle").textContent = t.savedMemoriesTitle;
    memorySearchInput.placeholder = t.searchPlaceholder;
    loadMemory();
    renderSavedMemories();

    document.getElementById("footerText").textContent = t.footer;

    showEvents();
}

const gregorianBtn = document.getElementById("gregorianBtn");
const ethiopianBtn = document.getElementById("ethiopianBtn");

gregorianBtn.addEventListener("click", function() {
    calendarType = "gregorian";
    gregorianBtn.classList.add("active-switch");
    ethiopianBtn.classList.remove("active-switch");
    updateLanguage();
    renderCalendar();
});

ethiopianBtn.addEventListener("click", function() {
    calendarType = "ethiopian";
    ethiopianBtn.classList.add("active-switch");
    gregorianBtn.classList.remove("active-switch");
    updateLanguage();
    renderCalendar();
});

function renderCalendar() {
    calendarDays.innerHTML = "";

    if (calendarType === "gregorian") {
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();
        const firstDay = new Date(year, month, 1).getDay();
        const lastDate = new Date(year, month + 1, 0).getDate();

        monthYear.textContent = currentDate.toLocaleDateString("en-US", {
            month: "long",
            year: "numeric"
        });
        for (let i = 0; i < firstDay; i++) {
            calendarDays.appendChild(document.createElement("div"));
        }

        for (let day = 1; day <= lastDate; day++) {
            const dateKey = year + "-" + (month + 1) + "-" + day;
            createCalendarDay(day, dateKey, dateKey === todayGregKey);
        }

    } else {
        const firstDay = getEthiopianMonthStartWeekday(currentEthYear, currentEthMonth);
        const lastDate = currentEthMonth === 13
            ? (isEthiopianLeapYear(currentEthYear) ? 6 : 5)
            : 30;

        monthYear.textContent = ethiopianMonths[currentEthMonth - 1] + " " + currentEthYear;

        for (let i = 0; i < firstDay; i++) {
            calendarDays.appendChild(document.createElement("div"));
        }

        for (let day = 1; day <= lastDate; day++) {
            const dateKey = "E-" + currentEthYear + "-" + currentEthMonth + "-" + day;
            createCalendarDay(toGeezNumber(day), dateKey, dateKey === todayEthKey);
        }
    }
}

function createCalendarDay(displayDay, dateKey, isToday) {
    const dayElement = document.createElement("div");
    dayElement.textContent = displayDay;

    if (isToday) {
        dayElement.classList.add("today");
    }

    if (selectedDate === dateKey) {
        dayElement.classList.add("selected");
    }

    if (events[dateKey] && events[dateKey].length > 0) {
        dayElement.classList.add("has-event");
    }

    dayElement.addEventListener("click", function() {
        selectedDate = dateKey;
        selectedDateText.textContent = translations[calendarType].eventsFor + dateKey;
        renderCalendar();
        showEvents();
    });

    calendarDays.appendChild(dayElement);
}

// Show events with Edit and Delete buttons
function showEvents() {
    eventList.innerHTML = "";
    const t = translations[calendarType];

    if (!selectedDate || !events[selectedDate]) {
        return;
    }

    events[selectedDate].forEach(function(event, index) {
        const li = document.createElement("li");

        const eventText = document.createElement("span");
        eventText.textContent = event;
        eventText.classList.add("event-category");

        const editBtn = document.createElement("button");
        editBtn.textContent = t.edit;
        editBtn.classList.add("edit-btn");

        editBtn.addEventListener("click", function() {
            const promptMsg = calendarType === "ethiopian" ? "እቅድሽን አስተካክዪ፡" : "Edit your event:";
            const newEvent = prompt(promptMsg, event);

            if (newEvent !== null && newEvent.trim() !== "") {
                events[selectedDate][index] = newEvent.trim();
                saveEvents();
                showEvents();
                renderCalendar();
            }
        });

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = t.delete;
        deleteBtn.classList.add("delete-btn");

        deleteBtn.addEventListener("click", function() {
            events[selectedDate].splice(index, 1);
            saveEvents();
            showEvents();
            renderCalendar();
        });

        li.appendChild(eventText);
        li.appendChild(editBtn);
        li.appendChild(deleteBtn);

        eventList.appendChild(li);
    });
}

// Add event
addEventBtn.addEventListener("click", function() {
    const eventName = eventInput.value.trim();

    if (!selectedDate) {
        alert(calendarType === "ethiopian" ? "እባክሽ መጀመሪያ ቀን ምረጪ።" : "Please select a date first.");
        return;
    }

    if (eventName === "") {
        alert(calendarType === "ethiopian" ? "እባክሽ እቅድሽን ጻፊ።" : "Please enter an event.");
        return;
    }

    if (!events[selectedDate]) {
        events[selectedDate] = [];
    }

    const selectedCategoryLabel = eventCategory.options[eventCategory.selectedIndex].text;
    events[selectedDate].push("[" + selectedCategoryLabel + "] " + eventName);

    saveEvents();
    eventInput.value = "";

    showEvents();
    renderCalendar();
});
// Previous and next month navigation
prevBtn.addEventListener("click", function() {
    if (calendarType === "gregorian") {
        currentDate.setMonth(currentDate.getMonth() - 1);
    } else {
        currentEthMonth--;
        if (currentEthMonth < 1) {
            currentEthMonth = 13;
            currentEthYear--;
        }
    }
    renderCalendar();
});

nextBtn.addEventListener("click", function() {
    if (calendarType === "gregorian") {
        currentDate.setMonth(currentDate.getMonth() + 1);
    } else {
        currentEthMonth++;
        if (currentEthMonth > 13) {
            currentEthMonth = 1;
            currentEthYear++;
        }
    }
    renderCalendar();
});

// Daily Mood Tracker
const moodButtons = document.querySelectorAll(".mood-btn");
const moodResult = document.getElementById("moodResult");

function updateMoodDisplay() {
    const t = translations[calendarType];
    const today = new Date();
    const todayKey = today.getFullYear() + "-" + (today.getMonth() + 1) + "-" + today.getDate();
    const savedMood = localStorage.getItem("dailyMood-" + todayKey);

    if (savedMood) {
        const localizedMood = t.moods[savedMood] || savedMood;
        moodResult.textContent = t.moodSavedPrefix + localizedMood + " 💜";
        moodButtons.forEach(function(button) {
            button.classList.toggle("active-mood", button.getAttribute("data-mood") === savedMood);
        });
    } else {
        moodResult.textContent = t.moodDefault;
    }
}

moodButtons.forEach(function(button) {
    button.addEventListener("click", function() {
        const mood = button.getAttribute("data-mood");
        const moodToday = new Date();
        const moodDateKey = moodToday.getFullYear() + "-" +
            (moodToday.getMonth() + 1) + "-" +
            moodToday.getDate();

        localStorage.setItem("dailyMood-" + moodDateKey, mood);
        updateMoodDisplay();
    });
});

// Memory of the Day + Saved Memories List & Search
const memoryDate = document.getElementById("memoryDate");
const memoryInput = document.getElementById("memoryInput");
const saveMemoryBtn = document.getElementById("saveMemoryBtn");
const memoryResult = document.getElementById("memoryResult");
const memorySearchInput = document.getElementById("memorySearchInput");
const savedMemoriesList = document.getElementById("savedMemoriesList");

const today = new Date();
const memoryTodayKey = today.getFullYear() + "-" +
    String(today.getMonth() + 1).padStart(2, "0") + "-" +
    String(today.getDate()).padStart(2, "0");

memoryDate.value = memoryTodayKey;

function loadMemory() {
    const t = translations[calendarType];
    const key = "dailyMemory-" + memoryDate.value;
    const savedMemory = localStorage.getItem(key);
    memoryInput.value = savedMemory || "";
    memoryResult.textContent = savedMemory ? t.memorySaved : t.memoryEmpty;
}

function getAllSavedMemories() {
    const list = [];
    for (let i = 0; i < localStorage.length; i++) {
        const storageKey = localStorage.key(i);
        if (storageKey && storageKey.startsWith("dailyMemory-")) {
            const text = localStorage.getItem(storageKey);
            if (text && text.trim() !== "") {
                const dateStr = storageKey.replace("dailyMemory-", "");
                list.push({ date: dateStr, text: text });
            }
        }
    }
    // Sort newest dates first
    list.sort((a, b) => b.date.localeCompare(a.date));
    return list;
}

function renderSavedMemories() {
    const t = translations[calendarType];
    const query = (memorySearchInput.value || "").trim().toLowerCase();
    const allMemories = getAllSavedMemories();

    const filtered = allMemories.filter(item =>
        item.date.toLowerCase().includes(query) || item.text.toLowerCase().includes(query)
    );

    savedMemoriesList.innerHTML = "";
    if (filtered.length === 0) {
        const emptyLi = document.createElement("li");
        emptyLi.className = "empty-memory-item";
        emptyLi.textContent = t.noMemoriesFound;
        savedMemoriesList.appendChild(emptyLi);
        return;
    }

    filtered.forEach(item => {
        const li = document.createElement("li");
        li.className = "memory-item";

        const contentDiv = document.createElement("div");
        contentDiv.className = "memory-content";

        const dateSpan = document.createElement("strong");
        dateSpan.className = "memory-date-badge";
        dateSpan.textContent = item.date;
        dateSpan.title = calendarType === "ethiopian" ? "ይህን ቀን ለመክፈት ነካ ያድርጉ" : "Click to open this date";
        dateSpan.addEventListener("click", function() {
            memoryDate.value = item.date;
            loadMemory();
            memoryInput.focus();
        });

        const textP = document.createElement("p");
        textP.className = "memory-text";
        textP.textContent = item.text;

        contentDiv.appendChild(dateSpan);
        contentDiv.appendChild(textP);

        const delBtn = document.createElement("button");
        delBtn.textContent = t.delete;
        delBtn.className = "delete-btn";
        delBtn.addEventListener("click", function() {
            localStorage.removeItem("dailyMemory-" + item.date);
            if (memoryDate.value === item.date) {
                memoryInput.value = "";
                memoryResult.textContent = t.memoryEmpty;
            }
            renderSavedMemories();
        });

        li.appendChild(contentDiv);
        li.appendChild(delBtn);
        savedMemoriesList.appendChild(li);
    });
}

memoryDate.addEventListener("change", loadMemory);
memorySearchInput.addEventListener("input", renderSavedMemories);

saveMemoryBtn.addEventListener("click", function() {
    const t = translations[calendarType];
    if (!memoryDate.value) {
        alert(calendarType === "ethiopian" ? "እባክሽ ቀን ምረጪ።" : "Please select a date.");
        return;
    }

    const memory = memoryInput.value.trim();
    if (memory === "") {
        alert(calendarType === "ethiopian" ? "እባክሽ መጀመሪያ ትዝታሽን ጻፊ።" : "Please write your memory first.");
        return;
    }

    const key = "dailyMemory-" + memoryDate.value;
    localStorage.setItem(key, memory);
    memoryResult.textContent = t.memorySaved;
    renderSavedMemories();
});

updateLanguage();
renderCalendar();

todayBtn.addEventListener("click", function() {
    const now = new Date();
    currentDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    const ethNow = getEthiopianDate(now);
    currentEthYear = ethNow.year;
    currentEthMonth = ethNow.month;

    renderCalendar();
    showEvents();
});