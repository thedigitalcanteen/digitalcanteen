window.tdcWorkspace.register('familySchoolMenu',document.currentScript,function(){
// =====================
// ELEMENT SELECTORS
// =====================
const studentTabs = document.querySelectorAll(".tab");
const studentSections = document.querySelectorAll("main .menu-grid > div");
const filterButtons = document.querySelectorAll(".filter-btn");

let activeFilter = "all"; // current meal filter

// =====================
// FUNCTION TO FILTER CARDS
// =====================
function applyMealFilter(filter) {
    // Find the visible student section
    const visibleSection = Array.from(studentSections).find(section => section.style.display !== "none");
    if (!visibleSection) return;

    const cards = visibleSection.querySelectorAll(".card");
    cards.forEach(card => {
        if (filter === "all") {
            card.style.display = "block";
        } else {
            const types = card.dataset.type;
            card.style.display = types && types.includes(filter) ? "block" : "none";
        }
    });
}

// =====================
// STUDENT TAB CLICK
// =====================
studentTabs.forEach(tab => {
    tab.addEventListener("click", function() {
        // Set active tab
        studentTabs.forEach(t => t.classList.remove("active"));
        this.classList.add("active");

        const selectedStudent = this.dataset.student;

        // Show only the selected student's section
        studentSections.forEach(section => {
            section.style.display = section.dataset.student === selectedStudent ? "contents" : "none";
        });

        // Apply the currently active meal filter
        applyMealFilter(activeFilter);
    });
});

// =====================
// MEAL FILTER CLICK
// =====================
filterButtons.forEach(button => {
    button.addEventListener("click", function() {
        // Set active filter
        filterButtons.forEach(btn => btn.classList.remove("active"));
        this.classList.add("active");

        activeFilter = this.dataset.filter;

        // Apply filter to visible cards
        applyMealFilter(activeFilter);
    });
});

// =====================
// INITIAL SETUP
// =====================
// Show the tab that has "active" class by default
const initialTab = document.querySelector(".tab.active") || studentTabs[0];
initialTab?.click();
})
