
const languageSelect = document.getElementById("language");
const voiceButton = document.getElementById("voiceButton");

let currentLanguage = "en";

// --------------------------------
// LANGUAGE TRANSLATION
// --------------------------------

function changeLanguage() {
    currentLanguage = languageSelect.value;

    document.querySelectorAll("[data-en][data-te]").forEach(element => {
        const translation = element.getAttribute("data-" + currentLanguage);

        if (translation !== null) {
            element.textContent = translation;
        }
    });

    document.documentElement.lang = currentLanguage;

    document.body.classList.toggle(
        "telugu",
        currentLanguage === "te"
    );

    voiceButton.textContent =
        currentLanguage === "te" ? "🔊 వాయిస్" : "🔊 Voice";

    // Refresh saved token in selected language
    const saved = localStorage.getItem("lastOPRegistration");

    if (saved) {
        try {
            displayToken(JSON.parse(saved));
        } catch (error) {
            console.error("Could not restore token", error);
        }
    }
}

languageSelect.addEventListener("change", changeLanguage);


// --------------------------------

// --------------------------------
// VOICE ASSISTANCE
// --------------------------------

function speakPage() {

    if (!("speechSynthesis" in window)) {
        alert("Your browser does not support voice assistance.");
        return;
    }

    const messages = {
        en: "Welcome to Smart OP Care. You can register for a hospital appointment and check your token.",
        te: "స్మార్ట్ ఓపీ కేర్ కు స్వాగతం. మీరు ఆసుపత్రి అపాయింట్‌మెంట్ నమోదు చేసుకోవచ్చు మరియు మీ టోకెన్ తెలుసుకోవచ్చు."
    };

    const language = currentLanguage === "te" ? "te" : "en";

    window.speechSynthesis.cancel();

    const speech = new SpeechSynthesisUtterance(
        messages[language]
    );

    speech.lang = language === "te" ? "te-IN" : "en-IN";
    speech.rate = 0.85;
    speech.volume = 1;
    speech.pitch = 1;

    window.speechSynthesis.speak(speech);
}

if (voiceButton) {
    voiceButton.addEventListener("click", speakPage);
}


// --------------------------------
// DATE VALIDATION
// --------------------------------

const dateInput = document.getElementById("date");

const today = new Date();

const localToday = new Date(
    today.getTime() - today.getTimezoneOffset() * 60000
).toISOString().split("T")[0];

dateInput.min = localToday;


// --------------------------------
// TOKEN COUNTER
// --------------------------------

let tokenCounter =
    Number(localStorage.getItem("opTokenCounter")) || 0;


// --------------------------------
// SAFE HTML DISPLAY
// --------------------------------

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}


// --------------------------------
// TRANSLATED TOKEN DISPLAY
// --------------------------------

function displayToken(patient) {

    const isTelugu = currentLanguage === "te";

    const labels = isTelugu ? {
        success: "నమోదు విజయవంతమైంది!",
        name: "రోగి పేరు",
        age: "వయస్సు",
        gender: "లింగం",
        hospital: "ఆసుపత్రి",
        department: "విభాగం",
        date: "అపాయింట్‌మెంట్ తేదీ",
        waiting: "అంచనా వేచి ఉండే సమయం",
        status: "స్థితి",
        generated: "డెమో టోకెన్ రూపొందించబడింది",
        minutes: "నిమిషాలు"
    } : {
        success: "Registration Successful!",
        name: "Patient Name",
        age: "Age",
        gender: "Gender",
        hospital: "Hospital",
        department: "Department",
        date: "Appointment Date",
        waiting: "Estimated Waiting Time",
        status: "Status",
        generated: "Demo token generated",
        minutes: "minutes"
    };

    const genderTranslations = {
        "Male": "పురుషుడు",
        "Female": "స్త్రీ",
        "Other": "ఇతరులు"
    };

    const genderValue = isTelugu
        ? genderTranslations[patient.gender]
        : patient.gender;

    const hospitalTranslations = {
        "King George Hospital, Visakhapatnam": "కింగ్ జార్జ్ ఆసుపత్రి, విశాఖపట్నం",
        "Government General Hospital, Vijayawada": "ప్రభుత్వ జనరల్ ఆసుపత్రి, విజయవాడ",
        "Government Medical College Hospital, Anakapalli": "ప్రభుత్వ వైద్య కళాశాల ఆసుపత్రి, అనకాపల్లి"
    };

    const departmentTranslations = {
        "General Medicine": "సాధారణ వైద్యం",
        "Cardiology": "గుండె వైద్యం",
        "Orthopedics": "ఎముకల వైద్యం",
        "Dermatology": "చర్మ వైద్యం",
        "Pediatrics": "పిల్లల వైద్యం",
        "ENT": "చెవి ముక్కు గొంతు వైద్యం"
    };

    const hospitalValue = isTelugu
        ? hospitalTranslations[patient.hospital]
        : patient.hospital;

    const departmentValue = isTelugu
        ? departmentTranslations[patient.department]
        : patient.department;

    document.getElementById("tokenResult").innerHTML = `
        <h3>${labels.success}</h3>

        <div class="token-number">
            ${escapeHTML(patient.token)}
        </div>

        <p><strong>${labels.name}:</strong>
            ${escapeHTML(patient.name)}</p>

        <p><strong>${labels.age}:</strong>
            ${escapeHTML(patient.age)}</p>

        <p><strong>${labels.gender}:</strong>
            ${escapeHTML(genderValue)}</p>

        <p><strong>${labels.hospital}:</strong>
            ${escapeHTML(hospitalValue)}</p>

        <p><strong>${labels.department}:</strong>
            ${escapeHTML(departmentValue)}</p>

        <p><strong>${labels.date}:</strong>
            ${escapeHTML(patient.date)}</p>
<p><strong>Registration Type:</strong>
    ${escapeHTML(patient.registrationType || "Non-Emergency")}</p>

        <p><strong>${labels.waiting}:</strong>
            ${escapeHTML(patient.waitingMinutes)} ${labels.minutes}</p>

        <p><strong>${labels.status}:</strong>
            ${labels.generated}</p>
    `;

    document.getElementById("waitingTime").textContent =
        patient.waitingMinutes +
        (isTelugu ? " నిమిషాలు" : " min");
}


// --------------------------------
// REGISTRATION FORM
// --------------------------------

document.getElementById("registrationForm")
.addEventListener("submit", function(event) {

    event.preventDefault();

    const name = document.getElementById("name").value.trim();
    const age = Number(document.getElementById("age").value);
    const phone = document.getElementById("phone").value.trim();
    const gender = document.getElementById("gender").value;
    const hospital = document.getElementById("hospital").value;
    const department = document.getElementById("department").value;
    const date = document.getElementById("date").value;
const registrationType = document.querySelector(
    'input[name="registrationType"]:checked'
)?.value;
    if (
        !name ||
        !Number.isInteger(age) ||
        age < 1 ||
        age > 120 ||
        !/^[6-9]\d{9}$/.test(phone) ||
        !gender ||
        !hospital ||
        !department ||
!date ||
!registrationType ||
date < localToday
    ) {
        alert(
            currentLanguage === "te"
                ? "దయచేసి సరైన వివరాలను నమోదు చేయండి."
                : "Please enter valid registration details."
        );
        return;
    }

    tokenCounter++;

    localStorage.setItem("opTokenCounter", tokenCounter);

    const token = "OP-" + String(tokenCounter).padStart(3, "0");

    // Demo waiting time calculation
    const patientsAhead = (tokenCounter - 1) % 10;
    const waitingMinutes = patientsAhead * 10;

    const patient = {
    name,
    age,
    phone,
    gender,
    hospital,
    department,
    date,
    registrationType,
    token,
    waitingMinutes
};

    // Save latest registration
localStorage.setItem(
    "lastOPRegistration",
    JSON.stringify(patient)
);

// Save appointment history
let allAppointments = JSON.parse(
    localStorage.getItem("opAppointments") || "[]"
);

allAppointments.push(patient);

localStorage.setItem(
    "opAppointments",
    JSON.stringify(allAppointments)
);

displayToken(patient);
    alert(
        currentLanguage === "te"
            ? "ఓపీ టోకెన్ విజయవంతంగా రూపొందించబడింది!"
            : "OP Token Generated Successfully!"
    );

    document.getElementById("token").scrollIntoView({
        behavior: "smooth"
    });
});


// --------------------------------
// RESTORE SAVED TOKEN
// --------------------------------

const savedToken = localStorage.getItem("lastOPRegistration");

if (savedToken) {
    try {
        displayToken(JSON.parse(savedToken));
    } catch (error) {
        localStorage.removeItem("lastOPRegistration");
        console.error("Saved token could not be loaded", error);
    }
}

// Set initial language
changeLanguage();
// ====================================
// PATIENT SIGNUP AND LOGIN SYSTEM
// DEMO VERSION
// ====================================

const signupForm = document.getElementById("signupForm");
const loginForm = document.getElementById("loginForm");

const accountMessage = document.getElementById("accountMessage");
const profileCard = document.getElementById("profileCard");
const accountGrid = document.querySelector("#account .account-grid");

// --------------------------------
// LOGIN FIRST PAGE CONTROL
// --------------------------------

const siteNav = document.querySelector(".header nav");
const siteFooter = document.querySelector("footer");
const mainSections = Array.from(
    document.querySelector("main").children
);

function applyAuthView(isLoggedIn) {

    mainSections.forEach(section => {

       if (
    isLoggedIn &&
    section.id !== "loginSelection" &&
    section.id !== "adminPanel"
) {
    section.style.display = "";
} 
        else if (!isLoggedIn && section.id === "loginSelection") {
    section.style.display = "";
}
        else {
            section.style.display = "none";
        }
if (section.id === "quickAccess") {
    section.style.display = isLoggedIn ? "" : "none";
}
    });

    if (siteNav) {
        siteNav.style.display = isLoggedIn ? "" : "none";
    }

    if (siteFooter) {
        siteFooter.style.display = isLoggedIn ? "" : "none";
    }

    if (!isLoggedIn) {
        accountGrid.style.display = "grid";
        profileCard.hidden = true;
    }
}

// =====================================
// SEPARATE LOGIN SCREENS
// =====================================

function showPatientLogin() {

    document.getElementById("loginSelection").style.display = "none";

    document.getElementById("account").style.display = "block";
     const accountHeading =
    document.querySelector("#account .section-heading");

if (accountHeading) {
    accountHeading.style.display = "";
}
    document.getElementById("adminPanel").style.display = "none";

    document.getElementById("signupCard").style.display = "block";
    document.getElementById("loginCard").style.display = "block";

    document.getElementById("profileCard").hidden = true;
}


function showAdminLogin() {

    document.getElementById("loginSelection").style.display = "none";

    document.getElementById("account").style.display = "none";

    document.getElementById("adminPanel").style.display = "block";
}


// Show message
function showAccountMessage(en, te) {
    accountMessage.textContent =
        currentLanguage === "te" ? te : en;
}


// Display logged-in patient
function showPatientProfile(patient) {

    accountGrid.style.display = "none";
    profileCard.hidden = false;
          // Hide patient login heading after login
    const accountHeading =
        document.querySelector("#account .section-heading");

    if (accountHeading) {
        accountHeading.style.display = "none";
    }

    // Hide Patient Login navigation link
    const patientNavLink =
        document.querySelector('.header nav a[href="#account"]');

    if (patientNavLink) {
        patientNavLink.style.display = "none";
    }
    document.getElementById("profileName").textContent =
        patient.name;

    document.getElementById("profilePhone").textContent =
        patient.phone;
        // Update Profile Summary
document.getElementById("profileMobile").textContent =
    patient.phone;

const appointments = JSON.parse(
    localStorage.getItem("opAppointments") || "[]"
);

const patientAppointments = appointments.filter(
    appointment => appointment.phone === patient.phone
);

document.getElementById("profileAppointmentCount").textContent =
    patientAppointments.length;
    loadAppointmentHistory(patient.phone);
}

// Signup
signupForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const name = document.getElementById("signupName").value.trim();
    const phone = document.getElementById("signupPhone").value.trim();
    const password = document.getElementById("signupPassword").value;

    if (!/^[6-9]\d{9}$/.test(phone) || password.length < 6) {
        showAccountMessage(
            "Enter a valid mobile number and password.",
            "సరైన మొబైల్ నంబర్ మరియు పాస్‌వర్డ్ నమోదు చేయండి."
        );
        return;
    }

    let accounts = JSON.parse(
        localStorage.getItem("opPatientAccounts") || "[]"
    );

    // Check existing account
    const existingAccount = accounts.find(
        patient => patient.phone === phone
    );

    if (existingAccount) {
        showAccountMessage(
            "This mobile number is already registered. Please login.",
            "ఈ మొబైల్ నంబర్ ఇప్పటికే నమోదైంది. దయచేసి లాగిన్ అవ్వండి."
        );
        return;
    }

    const newPatient = {
        name: name,
        phone: phone,
        password: password
    };

    accounts.push(newPatient);

    localStorage.setItem(
        "opPatientAccounts",
        JSON.stringify(accounts)
    );

    signupForm.reset();

    showAccountMessage(
        "Account created successfully! Please login.",
        "మీ ఖాతా విజయవంతంగా సృష్టించబడింది! దయచేసి లాగిన్ అవ్వండి."
    );
});


// Login
loginForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const phone = document.getElementById("loginPhone").value.trim();
    const password = document.getElementById("loginPassword").value;

    const accounts = JSON.parse(
        localStorage.getItem("opPatientAccounts") || "[]"
    );

    const patient = accounts.find(
        account =>
            account.phone === phone &&
            account.password === password
    );

    if (!patient) {
        showAccountMessage(
            "Invalid mobile number or password.",
            "మొబైల్ నంబర్ లేదా పాస్‌వర్డ్ తప్పుగా ఉంది."
        );
        return;
    }

    // Save login session for this demo
    localStorage.setItem(
        "opLoggedInPatient",
        JSON.stringify({
            name: patient.name,
            phone: patient.phone
        })
    );

    loginForm.reset();

    accountMessage.textContent = "";

    showPatientProfile(patient);

applyAuthView(true);
accountGrid.style.display = "none";
profileCard.hidden = false;

document.getElementById("home").scrollIntoView({
    behavior: "smooth"
});
});


// Logout
document.getElementById("logoutButton")
.addEventListener("click", function() {

    localStorage.removeItem("opLoggedInPatient");

    profileCard.hidden = true;
    accountGrid.style.display = "grid";
applyAuthView(false);

document.getElementById("account").scrollIntoView({
    behavior: "smooth"
});

    showAccountMessage(
        "You have logged out successfully.",
        "మీరు విజయవంతంగా లాగ్అవుట్ అయ్యారు."
    );
});



// Restore login after page refresh

const savedPatient = localStorage.getItem("opLoggedInPatient");

if (savedPatient) {
    try {
        showPatientProfile(JSON.parse(savedPatient));
        applyAuthView(true);
    } catch (error) {
        localStorage.removeItem("opLoggedInPatient");
        applyAuthView(false);
    }
} else {
    applyAuthView(false);
}
// =====================================
// PATIENT APPOINTMENT HISTORY
// =====================================

function loadAppointmentHistory(phone) {

    const historyContainer =
        document.getElementById("appointmentHistory");

    if (!historyContainer) return;

    const appointments = JSON.parse(
        localStorage.getItem("opAppointments") || "[]"
    );

    const patientAppointments = appointments.filter(
        appointment => appointment.phone === phone
    );
     // Update total appointments count
const totalAppointments =
    document.getElementById("totalAppointments");

if (totalAppointments) {
    totalAppointments.textContent =
        patientAppointments.length;
}
    if (patientAppointments.length === 0) {
        historyContainer.innerHTML =
            "<p>No appointments found.</p>";
        return;
    }

    historyContainer.innerHTML = patientAppointments
        .slice()
        .reverse()
        .map(appointment => `
            <div class="history-item">
                <strong>Token:</strong>
                ${escapeHTML(appointment.token)}<br>
<strong>Registration Type:</strong>
${escapeHTML(appointment.registrationType || "Non-Emergency")}<br>

                <strong>Hospital:</strong>
                ${escapeHTML(appointment.hospital)}<br>

                <strong>Department:</strong>
                ${escapeHTML(appointment.department)}<br>

                <strong>Date:</strong>
                ${escapeHTML(appointment.date)}<br>

                <strong>Waiting Time:</strong>
                ${escapeHTML(appointment.waitingMinutes)} minutes
            </div>
        `).join("");
}

// =====================================
// SMART QUEUE DISPLAY
// DEMO VERSION - LOCAL BROWSER STORAGE
// =====================================

const queueStateKey = "opQueueState";

function getQueueAppointments() {
    return JSON.parse(
        localStorage.getItem("opAppointments") || "[]"
    );
}

function getQueueState() {
    return JSON.parse(
        localStorage.getItem(queueStateKey) ||
        '{"servedCount":0}'
    );
}

function saveQueueState(state) {
    localStorage.setItem(
        queueStateKey,
        JSON.stringify(state)
    );
}

function renderSmartQueue() {
    const appointments = getQueueAppointments();
    const state = getQueueState();

    const servedCount = Math.min(
        state.servedCount || 0,
        appointments.length
    );

    const currentToken = document.getElementById("currentToken");
    const nextToken = document.getElementById("nextToken");
    const patientsWaiting = document.getElementById("patientsWaiting");
    const queueWaitingTime = document.getElementById("queueWaitingTime");

    if (!currentToken || !nextToken ||
        !patientsWaiting || !queueWaitingTime) {
        return;
    }

    currentToken.textContent =
        servedCount > 0
            ? appointments[servedCount - 1].token
            : "Not Started";

    nextToken.textContent =
        servedCount < appointments.length
            ? appointments[servedCount].token
            : "No Next Token";

    patientsWaiting.textContent =
        appointments.length - servedCount;

    let waitingMinutes = 0;

    if (servedCount < appointments.length) {
        waitingMinutes =
            appointments[servedCount].waitingMinutes || 0;
    }

    queueWaitingTime.textContent =
        waitingMinutes + " minutes";
}

// Refresh queue after a new registration
const registrationFormForQueue =
    document.getElementById("registrationForm");

if (registrationFormForQueue) {
    registrationFormForQueue.addEventListener(
        "submit",
        function () {
            renderSmartQueue();
        }
    );
}

// =====================================
// ADMIN LOGIN
// DEMO CREDENTIALS ONLY
// =====================================

const adminLoginForm =
    document.getElementById("adminLoginForm");

const adminControls =
    document.getElementById("adminControls");

const adminMessage =
    document.getElementById("adminMessage");

// Demo username: admin
// Demo password: admin123

if (adminLoginForm) {
    adminLoginForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const username =
            document.getElementById("adminUsername").value.trim();

        const password =
            document.getElementById("adminPassword").value;

        if (username === "admin" && password === "admin123") {

            document.getElementById("loginSelection").style.display = "none";

            document.getElementById("account").style.display = "none";

            document.getElementById("adminPanel").style.display = "block";

            adminControls.hidden = false;

            adminMessage.textContent =
                "Admin login successful!";

            adminLoginForm.reset();

        } else {

            adminMessage.textContent =
                "Invalid admin username or password.";

        }
    });
}
    

// =====================================
// ADMIN - CALL NEXT PATIENT
// =====================================

const nextPatientButton =
    document.getElementById("nextPatientButton");

if (nextPatientButton) {
    nextPatientButton.addEventListener("click", function() {

        const appointments = getQueueAppointments();
        const state = getQueueState();

        if (state.servedCount >= appointments.length) {
            alert("No patients are waiting.");
            return;
        }

        state.servedCount++;

        saveQueueState(state);
        renderSmartQueue();

        alert(
            "Next patient called: " +
            appointments[state.servedCount - 1].token
        );
    });
}

// =====================================
// ADMIN - RESET QUEUE
// =====================================

const resetQueueButton =
    document.getElementById("resetQueueButton");

if (resetQueueButton) {
    resetQueueButton.addEventListener("click", function() {

        const confirmReset = confirm(
            "Reset queue progress? Patient registrations and history will not be deleted."
        );

        if (!confirmReset) return;

        saveQueueState({
            servedCount: 0
        });

        renderSmartQueue();

        alert("Queue progress has been reset.");
    });
}

// =====================================
// INITIAL QUEUE DISPLAY
// =====================================

renderSmartQueue();

// Update display if localStorage changes
window.addEventListener("storage", function(event) {
    if (
        event.key === "opAppointments" ||
        event.key === queueStateKey
    ) {
        renderSmartQueue();
    }
});

 // =====================================
 // PDF APPOINTMENT SLIP
 // =====================================

const downloadPDFButton =
    document.getElementById("downloadPDF");

if (downloadPDFButton) {

    downloadPDFButton.addEventListener("click", function() {

        const savedPatient = localStorage.getItem(
            "lastOPRegistration"
        );

        if (!savedPatient) {
            alert("Please register first.");
            return;
        }

        if (!window.jspdf) {
            alert("PDF library not loaded. Check internet connection.");
            return;
        }

        const patient = JSON.parse(savedPatient);

        const { jsPDF } = window.jspdf;

        const pdf = new jsPDF();

        // PROFESSIONAL BLUE HEADER
pdf.setFillColor(15, 76, 129);
pdf.rect(0, 0, 210, 48, "F");

pdf.setTextColor(255, 255, 255);

pdf.setFontSize(22);
pdf.setFont("helvetica", "bold");

pdf.text("SMART OP CARE", 105, 21, {
    align: "center"
});

pdf.setFontSize(14);
pdf.setFont("helvetica", "normal");

pdf.text("OP APPOINTMENT SLIP", 105, 34, {
    align: "center"
});

// Reset text color
pdf.setTextColor(0, 0, 0);

        pdf.setFontSize(12);

        const details = [
            ["Token Number", patient.token],
            ["Patient Name", patient.name],
            ["Age", String(patient.age)],
            ["Phone", patient.phone],
            ["Gender", patient.gender],
            ["Hospital", patient.hospital],
            ["Department", patient.department],
            ["Appointment Date", patient.date],
            ["Registration Type", patient.registrationType],
            ["Estimated Waiting", patient.waitingMinutes + " minutes"]
        ];

        pdf.setFont("helvetica", "bold");
pdf.setFontSize(13);
pdf.setTextColor(15, 76, 129);

pdf.text("PATIENT DETAILS", 25, 60);

pdf.setTextColor(0, 0, 0);
pdf.setFont("helvetica", "normal");

let y = 72;

        details.forEach(item => {

            if (item[0] === "Token Number") {

    pdf.setFillColor(225, 240, 255);
    pdf.roundedRect(20, y - 8, 170, 14, 3, 3, "F");

    pdf.setFont("helvetica", "bold");
    pdf.setTextColor(15, 76, 129);

    pdf.text(item[0] + ":", 25, y);
    pdf.text(String(item[1] || ""), 85, y);

    pdf.setTextColor(0, 0, 0);
    pdf.setFont("helvetica", "normal");

} else {

    pdf.setFont("helvetica", "bold");
    pdf.setTextColor(65, 85, 105);

    pdf.text(item[0] + ":", 25, y);

    pdf.setFont("helvetica", "normal");
    pdf.setTextColor(0, 0, 0);

    pdf.text(String(item[1] || ""), 85, y);

}

y += 12;
        });

        pdf.line(20, y, 190, y);

        pdf.setFontSize(12);

pdf.text(
    "Appointment QR Code",
    105,
    y + 12,
    { align: "center" }
);

const qrCanvas = document.querySelector("#qrcode canvas");

if (qrCanvas) {
    const qrImage = qrCanvas.toDataURL("image/png");

    pdf.addImage(
        qrImage,
        "PNG",
        80,
        y + 18,
        50,
        50
    );
}

// PROFESSIONAL FOOTER
pdf.setDrawColor(15, 76, 129);
pdf.line(20, y + 70, 190, y + 70);

pdf.setFontSize(10);
pdf.setTextColor(90, 90, 90);

pdf.text(
    "This is a demo appointment slip, not an official hospital booking.",
    105,
    y + 78,
    { align: "center" }
);

pdf.setFontSize(9);

pdf.text(
    "SMART OP CARE | Digital OP Registration System",
    105,
    y + 87,
    { align: "center" }
);

pdf.setTextColor(0, 0, 0);

        pdf.save(patient.token + "_Appointment.pdf");

    });
}

// =====================================
// SMART OP CARE - QR CODE GENERATION
// =====================================


function generateAppointmentQR(patient) {
    const qrContainer = document.getElementById("qrcode");

    if (!qrContainer) return;

    qrContainer.innerHTML = "";

    if (typeof QRCode === "undefined") {
        console.error("QR Code library not loaded.");
        return;
    }

    const qrData = {
        token: patient.token,
        name: patient.name,
        age: patient.age,
        phone: patient.phone,
        gender: patient.gender,
        hospital: patient.hospital,
        department: patient.department,
        date: patient.date,
        registrationType: patient.registrationType,
        waitingTime: patient.waitingMinutes + " minutes"
    };

    const appointmentURL = new URL(
        "appointment.html",
        window.location.href
    );

    appointmentURL.hash = encodeURIComponent(
        JSON.stringify(qrData)
    );

    new QRCode(qrContainer, {
        text: appointmentURL.href,
        width: 180,
        height: 180,
        correctLevel: QRCode.CorrectLevel.H
    });
}



// Generate QR after registration
const originalDisplayToken = displayToken;

displayToken = function(patient) {
    originalDisplayToken(patient);
    generateAppointmentQR(patient);
};


// Restore QR after refresh
const qrSavedPatient = localStorage.getItem(
    "lastOPRegistration"
);

if (qrSavedPatient) {
    try {
        generateAppointmentQR(JSON.parse(qrSavedPatient));
    } catch (error) {
        console.error("QR restoration failed:", error);
    }
}
// =====================================
// ADMIN LOGOUT
// =====================================

const adminLogoutButton =
    document.getElementById("adminLogoutButton");

if (adminLogoutButton) {
    adminLogoutButton.addEventListener("click", function() {

        adminControls.hidden = true;

        document.getElementById("adminPanel").style.display = "none";

        document.getElementById("loginSelection").style.display = "block";

        document.getElementById("adminLoginForm").reset();

        adminMessage.textContent = "";

        alert("Admin logged out successfully!");

    });
}