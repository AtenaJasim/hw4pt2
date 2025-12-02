/* 
script.js file
Atena Jasim
This file generates a dynamic multiplication table from the 4 user inputs
It has input validation using jQuery where it only allows numbers between -50 and 50
and doesn't allow for empty inputs.
*/

const MIN = -50;
const MAX = 50;

function computeRangesFromInputs() {
    const ids = ['horizontalInput1', 'horizontalInput2', 'verticalInput1', 'verticalInput2'];
    const nums = ids.map(id => document.getElementById(id).valueAsNumber);

    if (nums.some(Number.isNaN)) {
        return null;
    }

    let [hStart, hEnd, vStart, vEnd] = nums;

    // Swap if start > end
    if (hStart > hEnd) {
        [hStart, hEnd] = [hEnd, hStart];
    }
    if (vStart > vEnd) {
        [vStart, vEnd] = [vEnd, vStart];
    }

    return { hStart, hEnd, vStart, vEnd };
}

// Build multiplication table
function buildTable(ranges, containerEl) {
    if (!containerEl || !ranges) {
        return;
    }

    containerEl.innerHTML = '';

    const table = document.createElement('table');
    table.classList.add('mult-table');
    table.style.borderCollapse = 'collapse';

    const headerRow = document.createElement('tr');
    const corner = document.createElement('th');
    corner.textContent = '';
    corner.style.border = '1px solid black';
    corner.style.padding = '6px';
    headerRow.appendChild(corner);

    for (let h = ranges.hStart; h <= ranges.hEnd; h++) {
        const th = document.createElement('th');
        th.textContent = h;
        th.style.border = '1px solid black';
        th.style.padding = '6px';
        headerRow.appendChild(th);
    }
    table.appendChild(headerRow);

    for (let v = ranges.vStart; v <= ranges.vEnd; v++) {
        const row = document.createElement('tr');
        const th = document.createElement('th');
        th.textContent = v;
        th.style.border = '1px solid black';
        th.style.padding = '6px';
        row.appendChild(th);

        for (let h = ranges.hStart; h <= ranges.hEnd; h++) {
            const td = document.createElement('td');
            td.textContent = v * h;
            td.style.border = '1px solid black';
            td.style.padding = '6px';
            row.appendChild(td);
        }
        table.appendChild(row);
    }

    containerEl.appendChild(table);
}

function generateTable() {
    const errorEl = document.getElementById('errorMsg');
    if (errorEl) {
        errorEl.textContent = '';
    }

    const ranges = computeRangesFromInputs();
    if (!ranges) {
        return null;
    }

    const tableContainer = document.getElementById('tableContainer');
    buildTable(ranges, tableContainer);
    return ranges;
}

$(function () {
    // Initialize jQuery UI tabs
    const $tabs = $('#tabs').tabs();
    let tabCounter = 1;

    // Create a new tab with its own table
    function addTableTab(ranges) {
        if (!ranges) {
            return;
        }

        const label = `${ranges.hStart} to ${ranges.hEnd} x ${ranges.vStart} to ${ranges.vEnd}`;
        const id = `tab-${tabCounter++}`;

        const $li = $(`
            <li data-tab-id="${id}">
                <input type="checkbox" class="tab-select" title="Select this tab">
                <a href="#${id}">${label}</a>
                <span class="tab-close" title="Close tab">&#215;</span>
            </li>
        `);

        $tabs.find('.ui-tabs-nav').append($li);

        const $panel = $(`<div id="${id}" class="table-panel"></div>`);
        buildTable(ranges, $panel[0]);
        $tabs.append($panel);

        $tabs.tabs('refresh');

        // Activate the new tab
        const index = $tabs.find('.ui-tabs-nav li').length - 1;
        $tabs.tabs('option', 'active', index);
    }

    function setupSlider(inputId) {
        const $input = $('#' + inputId);
        const $slider = $('#slider-' + inputId);

        // Default value if empty
        if ($input.val() === '') {
            $input.val(0);
        }

        let startVal = parseInt($input.val(), 10);
        if (isNaN(startVal)) {
            startVal = 0;
        }
        if (startVal < MIN) startVal = MIN;
        if (startVal > MAX) startVal = MAX;
        $input.val(startVal);

        $slider.slider({
            min: MIN,
            max: MAX,
            value: startVal,
            slide: function (event, ui) {
                $input.val(ui.value);
                if ($('#multForm').valid()) {
                    generateTable();
                }
            },
            change: function (event, ui) {
                $input.val(ui.value);
                if ($('#multForm').valid()) {
                    generateTable();
                }
            }
        });

        $input.on('input change', function () {
            let val = parseInt(this.value, 10);
            if (!isNaN(val)) {
                if (val < MIN) val = MIN;
                if (val > MAX) val = MAX;
                this.value = val;
                $slider.slider('value', val);
            }
            if ($('#multForm').valid()) {
                generateTable();
            } else {
                $('#tableContainer').empty();
            }
        });
    }

    // Set up sliders for all four fields
    setupSlider('horizontalInput1');
    setupSlider('horizontalInput2');
    setupSlider('verticalInput1');
    setupSlider('verticalInput2');

    // jQuery Validation
    $('#multForm').validate({
        rules: {
            horizontalInput1: {
                required: true,
                number: true,
                range: [MIN, MAX]
            },
            horizontalInput2: {
                required: true,
                number: true,
                range: [MIN, MAX]
            },
            verticalInput1: {
                required: true,
                number: true,
                range: [MIN, MAX]
            },
            verticalInput2: {
                required: true,
                number: true,
                range: [MIN, MAX]
            }
        },
        messages: {
            horizontalInput1: {
                required: 'Enter the first number for the horizontal row.',
                number: 'This must be a number.',
                range: 'Use a number between -50 and 50.'
            },
            horizontalInput2: {
                required: 'Enter the last number for the horizontal row.',
                number: 'This must be a number.',
                range: 'Use a number between -50 and 50.'
            },
            verticalInput1: {
                required: 'Enter the first number for the vertical column.',
                number: 'This must be a number.',
                range: 'Use a number between -50 and 50.'
            },
            verticalInput2: {
                required: 'Enter the last number for the vertical column.',
                number: 'This must be a number.',
                range: 'Use a number between -50 and 50.'
            }
        },
        errorPlacement: function (error, element) {
            error.appendTo(element.closest('.field-group'));
        },
        highlight: function (element) {
            $(element).addClass('input-error');
        },
        unhighlight: function (element) {
            $(element).removeClass('input-error');
        },
        invalidHandler: function () {
            $('#errorMsg').text('Please fix the fields marked in red and try again.');
        },
        submitHandler: function (form, event) {
            $('#errorMsg').text('');
            const ranges = generateTable();
            if (ranges) {
                addTableTab(ranges);
            }
            return false;
        }
    });

    $('#multForm input[type="number"]').on('blur', function () {
        if ($('#multForm').valid()) {
            generateTable();
        }
    });

    $('#tabs').on('click', '.tab-close', function (e) {
        e.preventDefault();
        const $li = $(this).closest('li');
        const panelId = $li.find('a').attr('href');
        $(panelId).remove();
        $li.remove();
        $tabs.tabs('refresh');
    });

    $('#deleteSelectedTabs').on('click', function () {
        $('#tabs .ui-tabs-nav li').each(function () {
            const $li = $(this);
            const href = $li.find('a').attr('href');
            const $checkbox = $li.find('.tab-select');
            if ($checkbox.length && $checkbox.prop('checked')) {
                $(href).remove();
                $li.remove();
            }
        });
        $tabs.tabs('refresh');
    });
});
