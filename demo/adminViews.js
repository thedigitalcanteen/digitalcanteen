// Existing admin presenter logic, scoped to the current table or form.
window.adminViews=function(){
 switch(decodeURIComponent(location.pathname.split('/').pop()).replace(/\.html$/,'')){
 case "adminpaneladdeditstudentmanagement":
 {
const input=document.querySelector('.photo-input')
 if(!input)return
 const wrap=input.closest('.upload-box'),view=wrap.querySelector('.photo-preview'),choose=wrap.querySelector('.btn-upload')
 const original=view.innerHTML,remove=document.createElement('button'),feedback=document.createElement('p')
 remove.type='button';remove.textContent='Remove image';remove.hidden=true;remove.className='removeAdmin633'
 feedback.setAttribute('role','status');input.after(remove,feedback)
 let attempt=0
 choose.onclick=()=>input.click()
 remove.onclick=()=>{attempt++;input.value='';view.innerHTML=original;remove.hidden=true;choose.textContent='Browse files';feedback.textContent=''}
 input.onchange=async()=>{
  const f=input.files[0];if(!f)return
  const id=++attempt,url=URL.createObjectURL(f)
  try{
   if(!['image/png','image/jpeg'].includes(f.type))throw Error()
   const img=new Image();img.src=url;await img.decode()
   if(id!==attempt)return
   img.alt='Student profile preview';img.style.cssText='width:100%;height:100%;object-fit:cover;border-radius:50%'
   view.replaceChildren(img);remove.hidden=false;choose.textContent='Replace';feedback.textContent=f.name
  }catch{if(id===attempt)feedback.textContent='Choose a readable JPEG or PNG image.'}
  finally{URL.revokeObjectURL(url);input.value=''}
 }
 return
 }
 case "adminpanelcanteenmanagement":
 case "adminpanelkitchenmanagement":
 case "adminpanelparentsmanagement":
 case "adminpanelschoolmanagement":
 {
const rowsPerPage = 3; // adjust rows per page
    const $tableRows = $('.card table tbody tr');
    let filteredRows = $tableRows;
    let currentPage = 1;

    function showPage(page) {
        $tableRows.hide();
        const start = (page - 1) * rowsPerPage;
        const end = start + rowsPerPage;
        filteredRows.slice(start, end).show();

        $('.pagination-controls .page-btn').removeClass('active');
        $(`.pagination-controls .page-btn[data-page="${page}"]`).addClass('active');

        $('.pagination-info').text(`Page ${page} of ${Math.ceil(filteredRows.length / rowsPerPage)} — Total ${filteredRows.length} Managers`);
    }

    function renderPagination() {
        const totalPages = Math.ceil(filteredRows.length / rowsPerPage);
        const $paginationControls = $('.pagination-controls');
        $paginationControls.empty();

        $paginationControls.append(`<div class="page-btn prev"><i class="fa-solid fa-chevron-left"></i></div>`);

        for (let i = 1; i <= totalPages; i++) {
            $paginationControls.append(`<div class="page-btn" data-page="${i}">${i.toString().padStart(2,'0')}</div>`);
        }

        $paginationControls.append(`<div class="page-btn next"><i class="fa-solid fa-chevron-right"></i></div>`);
    }

    renderPagination();
    showPage(currentPage);

    $('.pagination-controls').on('click', '.page-btn', function() {
        const totalPages = Math.ceil(filteredRows.length / rowsPerPage);
        if ($(this).hasClass('prev')) {
            if (currentPage > 1) currentPage--;
        } else if ($(this).hasClass('next')) {
            if (currentPage < totalPages) currentPage++;
        } else {
            currentPage = parseInt($(this).data('page'));
        }
        showPage(currentPage);
    });

    function searchTable() {
        const query = $('.search-box input').val().toLowerCase();

        filteredRows = $tableRows.filter(function() {
            const name = $(this).find('.name').text().toLowerCase();
            const school = $(this).find('.school-cell').text().toLowerCase();
            const canteen = $(this).find('.canteen-cell').text().toLowerCase();
            const contact = $(this).find('.contact-cell').text().toLowerCase();

            return name.includes(query) || school.includes(query) || canteen.includes(query) || contact.includes(query);
        });

        currentPage = 1;
        renderPagination();
        showPage(currentPage);
    }

    // Trigger search on Enter key
    $('.search-box input').on('keypress', function(e) {
        if (e.which == 13) searchTable();
    });

    // Trigger search on **clicking the search icon**
    $('.searchbox').on('click', function() {
        searchTable();
    });
 return
 }
 case "adminpaneleditpermission":
 {
// Toggle all checkboxes when "Check All" is clicked
    $('.check-all').click(function(e) {
        e.preventDefault(); // prevent default link behavior

        // Toggle state based on first checkbox
        const allChecked = $('.permission-list .custom-checkbox').length === $('.permission-list .custom-checkbox.checked').length;

        if(allChecked) {
            // If all are checked, uncheck all
            $('.permission-list .custom-checkbox').removeClass('checked');
        } else {
            // Otherwise, check all
            $('.permission-list .custom-checkbox').addClass('checked');
        }
    });

    // Individual toggle when clicking a checkbox
    $('.permission-list .custom-checkbox').click(function() {
        $(this).toggleClass('checked');
    });
 return
 }
 case "adminpanelregistrations":
 case "adminpanelschoolregistrations":
 {
// Simple toggle for role selection
        const roleOptions = document.querySelectorAll('.role-option');
        roleOptions.forEach(option => {
            option.addEventListener('click', () => {
                roleOptions.forEach(opt => opt.classList.remove('active'));
                option.classList.add('active');
            });
        });
 return
 }
 case "adminpanelstudentmanagement - Copy":
 case "adminpanelstudentmanagement":
 {
const table = $('.table-card table');
    const rows = table.find('tbody tr');
    const rowsPerPage = 4;
    let currentPage = 1;
    const totalRows = rows.length;
    const totalPages = Math.ceil(totalRows / rowsPerPage);

    // Function to display a specific page
    function showPage(page) {
        currentPage = page;
        const start = (page - 1) * rowsPerPage;
        const end = start + rowsPerPage;

        rows.hide().slice(start, end).show(); // Show only current page rows

        // Update pagination info
        $('.pagination-info span:first').text(Math.min(end, totalRows));
        $('.pagination-info span:last').text(totalRows);

        // Build pagination buttons
        let buttons = '';

        // Previous button
        buttons += `<a href="#" class="page-btn" data-page="${Math.max(currentPage - 1, 1)}"><i class="fa-solid fa-chevron-left"></i></a>`;

        // Page numbers with simple ellipsis logic
        for (let i = 1; i <= totalPages; i++) {
            if (i === 1 || i === totalPages || Math.abs(i - currentPage) <= 1) {
                buttons += `<a href="#" class="page-btn ${i === currentPage ? 'active' : ''}" data-page="${i}">${i}</a>`;
            } else if (i === 2 && currentPage > 3) {
                buttons += `<span class="page-dots">...</span>`;
            } else if (i === totalPages - 1 && currentPage < totalPages - 2) {
                buttons += `<span class="page-dots">...</span>`;
            }
        }

        // Next button
        buttons += `<a href="#" class="page-btn" data-page="${Math.min(currentPage + 1, totalPages)}"><i class="fa-solid fa-chevron-right"></i></a>`;

        $('.pagination-controls').html(buttons);
    }

    // Initial display
    showPage(1);

    // Handle click on page buttons
    $(document).on('click', '.page-btn', function(e) {
        e.preventDefault();
        const page = parseInt($(this).data('page'));
        showPage(page);
    });
 return
 }
 }
}
if(!document.currentScript.hasAttribute('data-register'))window.adminViews()
