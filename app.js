function getUsers() {
    return JSON.parse(localStorage.getItem("thirdSpaceUsers")) || [];
}

function saveUsers(users) {
    localStorage.setItem("thirdSpaceUsers", JSON.stringify(users));
}

function getCurrentUser() {
    return JSON.parse(localStorage.getItem("thirdSpaceCurrentUser")) || null;
}

function setCurrentUser(user) {
    localStorage.setItem("thirdSpaceCurrentUser", JSON.stringify(user));
}

function logout() {
    localStorage.removeItem("thirdSpaceCurrentUser");
    window.location.href = "index.html";
}

function seedDemoUsers() {
    const users = getUsers();

    if (users.length === 0) {
        const demoUsers = [
            {
                id: Date.now(),
                fullName: "Shriya Gill",
                email: "shriya@example.com",
                password: "1234",
                role: "Startup Founder",
                company: "SparkLab",
                interests: "AI, startups, networking, product design"
            },
            {
                id: Date.now() + 1,
                fullName: "Rachi Bhavsar",
                email: "rachi@example.com",
                password: "1234",
                role: "Software Engineer",
                company: "Shopify",
                interests: "web development, AI, community building, hackathons"
            }
        ];

        saveUsers(demoUsers);
    }
}

function showMessage(elementId, message, type) {
    const el = document.getElementById(elementId);
    if (!el) return;
    el.className = `message ${type}`;
    el.textContent = message;
}

function parseInterests(text) {
    return text
        .toLowerCase()
        .split(",")
        .map(item => item.trim())
        .filter(item => item.length > 0);
}

function getSharedInterests(a, b) {
    const aInterests = parseInterests(a);
    const bInterests = parseInterests(b);
    return aInterests.filter(item => bInterests.includes(item));
}

function signupUser(event) {
    event.preventDefault();

    const fullName = document.getElementById("fullName").value.trim();
    const email = document.getElementById("email").value.trim().toLowerCase();
    const password = document.getElementById("password").value.trim();
    const role = document.getElementById("role").value.trim();
    const company = document.getElementById("company").value.trim();
    const interests = document.getElementById("interests").value.trim();

    if (!fullName || !email || !password || !role || !company || !interests) {
        showMessage("signupMessage", "Please fill in all fields.", "error");
        return;
    }

    const users = getUsers();
    const existingUser = users.find(user => user.email === email);

    let newUser;

    if (existingUser) {
        newUser = existingUser;
    } else {
        newUser = {
            id: Date.now(),
            fullName,
            email,
            password,
            role,
            company,
            interests
        };

        users.push(newUser);
        saveUsers(users);
    }

    setCurrentUser(newUser);

    showMessage("signupMessage", "Account created successfully. Redirecting...", "success");

    setTimeout(() => {
        window.location.href = "connect.html";
    }, 800);
}

function loginUser(event) {
    event.preventDefault();

    const email = document.getElementById("loginEmail").value.trim().toLowerCase();
    const password = document.getElementById("loginPassword").value.trim();

    if (!email || !password) {
        showMessage("loginMessage", "Please enter your email and password.", "error");
        return;
    }

    const users = getUsers();
    let matchedUser = users.find(user => user.email === email && user.password === password);

    // If exact user not found, create a temporary prototype user
    if (!matchedUser) {
        matchedUser = {
            id: Date.now(),
            fullName: email.split("@")[0],
            email: email,
            password: password,
            role: "Prototype User",
            company: "thirdSpace Demo",
            interests: "networking, AI, collaboration"
        };
    }

    setCurrentUser(matchedUser);
    showMessage("loginMessage", "Login successful. Redirecting...", "success");

    setTimeout(() => {
        window.location.href = "connect.html";
    }, 800);
}

function loadConnectPage() {
    let currentUser = getCurrentUser();

    // fallback prototype user so the flow never breaks
    if (!currentUser) {
        currentUser = {
            fullName: "Prototype User",
            email: "prototype@thirdspace.com",
            role: "Student",
            company: "thirdSpace Demo",
            interests: "AI, startups, networking"
        };
        setCurrentUser(currentUser);
    }

    const welcomeText = document.getElementById("welcomeText");
    if (welcomeText) {
        welcomeText.textContent = `Welcome, ${currentUser.fullName}. Tell us who you met in this third space.`;
    }

    const users = getUsers();
    const otherUsers = users.filter(user => user.email !== currentUser.email);

    const personBSelect = document.getElementById("personB");
    if (!personBSelect) return;

    personBSelect.innerHTML = `<option value="">Select a person</option>`;

    otherUsers.forEach(user => {
        const option = document.createElement("option");
        option.value = user.email;
        option.textContent = `${user.fullName} — ${user.role} at ${user.company}`;
        personBSelect.appendChild(option);
    });

    personBSelect.addEventListener("change", function () {
        const selectedUser = otherUsers.find(user => user.email === this.value);
        const profilePreview = document.getElementById("profilePreview");

        if (!selectedUser) {
            profilePreview.innerHTML = "";
            return;
        }

        profilePreview.innerHTML = `
            <div class="profile-box">
                <div class="profile-header">
                    <div class="avatar">${selectedUser.fullName.charAt(0)}</div>
                    <div>
                        <strong>${selectedUser.fullName}</strong><br>
                        ${selectedUser.role} at ${selectedUser.company}
                    </div>
                </div>

                <div class="muted-label">Interests</div>
                <div>${selectedUser.interests}</div>
            </div>
`       ;
    });
}

async function analyzeConnection(event) {
    event.preventDefault();

    const analyzeButton = event.target.querySelector('button[type="submit"]');
if (analyzeButton) {
    analyzeButton.disabled = true;
    analyzeButton.textContent = "Analyzing connection...";
}

const loadingBox = document.getElementById("aiLoading");
if (loadingBox) {
    loadingBox.style.display = "flex";
}

    const currentUser = getCurrentUser();
    if (!currentUser) {
        window.location.href = "login.html";
        return;
    }

    const personBEmail = document.getElementById("personB").value;
    const thirdSpace = document.getElementById("thirdSpace").value.trim();
    const eventName = document.getElementById("eventName").value.trim();
    const notes = document.getElementById("notes").value.trim();
    const connectionGoal = document.getElementById("connectionGoal").value.trim();

    if (!personBEmail || !thirdSpace || !eventName || !notes || !connectionGoal) {
        showMessage("connectMessage", "Please fill in all fields.", "error");
        return;
    }

    const users = getUsers();
    const personB = users.find(user => user.email === personBEmail);

    if (!personB) {
        showMessage("connectMessage", "Selected user was not found.", "error");
        return;
    }

    try {
        const response = await fetch("http://localhost:3000/analyze", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                personA: currentUser,
                personB,
                thirdSpace,
                eventName,
                notes,
                connectionGoal
            })
        });

        const data = await response.json();
        console.log("FRONTEND RECEIVED:", data);

        const fallbackShared = getSharedInterests(currentUser.interests, personB.interests);

        const resultData = {
            personA: currentUser,
            personB,
            thirdSpace,
            eventName,
            notes,
            connectionGoal,
            summary: data.summary || `${currentUser.fullName} and ${personB.fullName} connected at ${eventName} around shared interests in ${Array.isArray(data.sharedInterests) && data.sharedInterests.length ? data.sharedInterests.join(", ") : "AI and startups"}. Their conversation showed strong potential for continued networking and future collaboration.`,
            sharedThirdSpace: data.sharedThirdSpace || `${currentUser.fullName} and ${personB.fullName} met at ${eventName} in a ${thirdSpace}.`,
            sharedInterests: Array.isArray(data.sharedInterests) ? data.sharedInterests : fallbackShared,
            strength: data.strength || "Moderate",
            followUp: data.followUp || `Hi ${personB.fullName}! It was great meeting you at ${eventName}. I really enjoyed our conversation about ${notes}. I’d love to stay in touch.`,
            recommendedAction: data.recommendedAction || "Send a follow-up within 24 hours.",
            peopleText: `${currentUser.fullName} → ${personB.fullName}`,
            goal: connectionGoal
        };

        console.log("SAVING RESULT:", resultData);
        localStorage.setItem("thirdSpaceLastResult", JSON.stringify(resultData));
        window.location.href = "result.html";

    } catch (error) {
        console.error("AI request failed:", error);
        showMessage("connectMessage", "AI analysis failed. Make sure the AI server is running.", "error");
    }
}

function loadResultPage() {
    const result = JSON.parse(localStorage.getItem("thirdSpaceLastResult"));
    console.log("LOADED RESULT:", result);

    if (!result) {
        window.location.href = "connect.html";
        return;
    }

    document.getElementById("summary").textContent =
        result.summary || "No AI summary available.";

    document.getElementById("thirdSpaceText").textContent =
        result.sharedThirdSpace || "No third-space context available.";

    document.getElementById("peopleText").textContent =
        result.peopleText || "No people data available.";

    document.getElementById("strength").textContent =
        result.strength || "Unknown";

    document.getElementById("goal").textContent =
        result.goal || "No goal provided.";

    document.getElementById("followUp").textContent =
        result.followUp || "No follow-up generated.";

    document.getElementById("recommendedAction").textContent =
        result.recommendedAction || "No recommendation available.";

    const sharedInterestContainer = document.getElementById("sharedInterestTags");
    sharedInterestContainer.innerHTML = "";

    if (result.sharedInterests && result.sharedInterests.length > 0) {
        result.sharedInterests.forEach(interest => {
            const span = document.createElement("span");
            span.className = "tag";
            span.textContent = interest;
            sharedInterestContainer.appendChild(span);
        });
    } else {
        sharedInterestContainer.innerHTML = `<p>No shared-interest data available.</p>`;
    }
}

document.addEventListener("DOMContentLoaded", function () {
    seedDemoUsers();

    if (document.getElementById("personB")) {
        loadConnectPage();
    }

    if (document.getElementById("summary")) {
        loadResultPage();
    }
});

document.addEventListener("DOMContentLoaded", function () {
    seedDemoUsers();

    if (document.getElementById("personB")) {
        loadConnectPage();
    }

    if (document.getElementById("summary")) {
        loadResultPage();
    }
});