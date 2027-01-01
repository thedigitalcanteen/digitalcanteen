window.tdcWorkspace.register('familyOverview',document.currentScript,function(){

    const breakTabs = document.querySelectorAll(".tab");
    const categoryItems = document.querySelectorAll(".category-item");
    const menuCards = document.querySelectorAll(".menu-card");

    let selectedBreak = "morning";
    let selectedCategory = "all";

    function filterMenu() {
        menuCards.forEach(card => {
            const cardBreak = card.getAttribute("data-break");
            const cardCategory = card.getAttribute("data-category");

            const breakMatch = cardBreak === selectedBreak;
            const categoryMatch = selectedCategory === "all" || cardCategory === selectedCategory;

            if (breakMatch && categoryMatch) {
                card.style.display = "block";
            } else {
                card.style.display = "none";
            }
        });
    }

    // Break tab click
    breakTabs.forEach(tab => {
        tab.addEventListener("click", function () {
            breakTabs.forEach(t => t.classList.remove("active"));
            this.classList.add("active");

            selectedBreak = this.getAttribute("data-break");
            filterMenu();
        });
    });

    // Category click
    categoryItems.forEach(item => {
        item.addEventListener("click", function () {
            categoryItems.forEach(i => i.classList.remove("active"));
            this.classList.add("active");

            selectedCategory = this.getAttribute("data-category");
            filterMenu();
        });
    });

    filterMenu(); // Initial load
})
