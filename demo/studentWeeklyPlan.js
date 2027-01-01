window.tdcWorkspace.register('studentWeeklyPlan',document.currentScript,function(){
    const $=window.jQuery

    const $calendarGrid = $("#calendarGrid");
    const $currentMonthText = $(".current-month");
    const $prevBtn = $("#prevMonth");
    const $nextBtn = $("#nextMonth");
    let currentDate = new Date(2026,1);

    const mealsData = {
        "2026-02-01": ["Oats","Salad"],
        "2026-02-02": ["Pasta"],
        "2026-02-03": ["Stir Fry"],
        "2026-02-04": ["Beef Tacos"],
        "2026-02-05": ["Chicken Biryani","Pasta"],
        "2026-02-06": ["Chicken Curry","Rice"]
    };

    const weekDays = ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"];

    const foodItems = {
        "Bakery":["Bakery Chicken Wrap (12.99)","Bakery Croissant (5.99)"],
        "Burger":["Burger Wrap (12.99)","Cheeseburger (10.99)"],
        "Beverage":["Beverage Wrap (12.99)","Orange Juice (3.99)"],
        "Chicken":["Grilled Chicken Wrap (12.99)","Fried Chicken (14.99)"],
        "Pizza":["Pizza Piper (12.99)","Pepperoni Pizza (15.99)"]
    };

    // ✅ FORMAT DATE (FIX TIMEZONE ISSUE)
    function formatDate(date){
        const y = date.getFullYear();
        const m = (date.getMonth()+1).toString().padStart(2,'0');
        const d = date.getDate().toString().padStart(2,'0');
        return `${y}-${m}-${d}`;
    }

    // ✅ SHOW ONLY MEAL NAME (REMOVE PRICE + EXTRA)
    function getMealName(fullMealText){
        let parts = fullMealText.split("|");
        let name = parts.length > 1 ? parts[2].trim() : fullMealText.trim();
        return name.replace(/\s*\(.*?\)/,'').trim();
    }

    function renderWeekDays(){
        $(".calendar-header").remove();
        $.each(weekDays,function(i,day){
            $calendarGrid.prepend('<div class="calendar-header">'+day+'</div>');
        });
    }

    function renderCalendar(date){
        $calendarGrid.find(".calendar-day").remove();

        const year = date.getFullYear();
        const month = date.getMonth();
        const firstDay = new Date(year,month,1);
        const lastDay = new Date(year,month+1,0);

        const monthNames = ["January","February","March","April","May","June","July","August","September","October","November","December"];
        $currentMonthText.text(monthNames[month]+" "+year);

        let startDayIndex = firstDay.getDay();
        startDayIndex = startDayIndex===0 ? 6 : startDayIndex-1;

        for(let i=0;i<startDayIndex;i++){
            $calendarGrid.append('<div class="calendar-day empty-day"></div>');
        }

        const today = new Date();
        const isCurrentMonth = today.getFullYear()===year && today.getMonth()===month;

        for(let day=1; day<=lastDay.getDate(); day++){

            const fullDate = new Date(year,month,day);
            const formatted = formatDate(fullDate);
            const meals = mealsData[formatted] || [];

            let mealsHTML = "";
            meals.forEach(meal=>{
                let mealName = getMealName(meal);
                mealsHTML += '<div class="meal-item"><i class="fa-solid fa-bowl-food"></i> '+mealName+'</div>';
            });

            const todayClass = isCurrentMonth && day===today.getDate() ? " today" : "";

            const actionsHTML = `
                <div class="day-actions">
                    <button class="btn-action btn-edit" data-date="${formatted}">Update</button>
                    <button class="btn-action btn-cancel" data-date="${formatted}">Cancel</button>
                </div>
            `;

            $calendarGrid.append(
                '<div class="calendar-day '+todayClass+'" data-date="'+formatted+'">'+
                    '<div class="day-number">'+day+'</div>'+
                    mealsHTML+
                    actionsHTML+
                '</div>'
            );
        }
    }

    // ✅ POPUP
    const $popup = $("#mealPopup");
    const $popupDate = $("#popupDate");
    const $popupMealsContainer = $("#popupMealsContainer");
    let currentPopupDate = "";

    function openPopup(date){
        currentPopupDate = date;
        $popupDate.text("Meals for "+date);
        $popupMealsContainer.empty();

        const meals = mealsData[date] || [];

        meals.forEach(meal=>{
            $popupMealsContainer.append(
                '<div class="meal-item">'+
                    meal+
                    ' <span class="remove-meal" >❌</span>'+
                '</div>'
            );
        });

        $("#ChooseBreakTime").val("");
        $("#ChooseCategory").val("");
        $("#ChooseFoodItem").empty().append('<option value="" disabled selected>Select Food Item</option>');

        $popup.show();
    }

    $(".close-popup").click(function(){
        $popup.hide();
    });

    $calendarGrid.on("click",".btn-edit, .btn-add",function(){
        openPopup($(this).data("date"));
    });

    // ✅ CATEGORY → FOOD
    $("#ChooseCategory").change(function(){
        const cat = $(this).val();
        const items = foodItems[cat] || [];

        const $foodSelect = $("#ChooseFoodItem");
        $foodSelect.empty();
        $foodSelect.append('<option value="" disabled selected>Select Food Item</option>');

        items.forEach(item=>{
            $foodSelect.append('<option value="'+item+'">'+item+'</option>');
        });
    });

    // ✅ ADD MEAL
    $("#addMealBtn").click(function(){

        const breakTime = $("#ChooseBreakTime").val();
        const category = $("#ChooseCategory").val();
        const foodItem = $("#ChooseFoodItem").val();

        if(!breakTime || !category || !foodItem){
            alert("Select Break, Category, Food Item");
            return;
        }

        const mealText = breakTime+" | "+category+" | "+foodItem;

        $popupMealsContainer.append(
            '<div class="meal-item">'+
                mealText+
                ' <span class="remove-meal" >❌</span>'+
            '</div>'
        );

        // reset
        $("#ChooseBreakTime").val("");
        $("#ChooseCategory").val("");
        $("#ChooseFoodItem").empty().append('<option value="" disabled selected>Select Food Item</option>');
    });

    // ✅ REMOVE MEAL
    $popup.on("click",".remove-meal",function(){
        $(this).closest(".meal-item").remove();
    });

    // ✅ SAVE
    $("#saveMealsBtn").click(function(){

        const meals = [];

        $popupMealsContainer.find(".meal-item").each(function(){
            meals.push($(this).clone().children().remove().end().text().trim());
        });

        mealsData[currentPopupDate] = meals;

        renderCalendar(currentDate);
        $popup.hide();
    });

    // ✅ CANCEL DAY
    $calendarGrid.on("click",".btn-cancel",function(){
        const date = $(this).data("date");

        // if(confirm("Cancel meals for this day?")){
            delete mealsData[date];
            renderCalendar(currentDate);
        // }
    });

    // ✅ MONTH NAV
    $prevBtn.click(function(){
        currentDate.setMonth(currentDate.getMonth()-1);
        renderCalendar(currentDate);
    });

    $nextBtn.click(function(){
        currentDate.setMonth(currentDate.getMonth()+1);
        renderCalendar(currentDate);
    });

    renderWeekDays();
    renderCalendar(currentDate);
})
