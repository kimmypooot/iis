$(document).ready(function () {
    fetchInterns('Accepted', '#internsTable', true);
    fetchInterns('Finished', '#internsTableFinished', false);

    // Click events
    $(document).on('click', '#viewInternDetailsBtn', function () {
        getInternProfileDetails($(this).data('id'));
    });

    $(document).on("click", "#viewDtrBtn", function () {
        const userId = $(this).attr("data-id"); // <-- use attr() since you set it with attr()
        console.log("clicked userId:", userId);
        
        $('#internDetailsModal').modal('hide');
        $('#timeLogModal').modal('show').on('hidden.bs.modal', function () {
            $('#internDetailsModal').modal('show');
        });
    
        internsDtrTable(userId);
    });

    $(document).on("click", '#approveBtn', function () {
        const internId = $(this).data('id');
        const dateToday = new Date().toLocaleDateString('en-CA', {
            timeZone: 'Asia/Manila',
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
        });

        Luma.Alert('Update Status?', "Are you sure you want to update the status to 'Finished'? This change cannot be undone.", 'warning')
            .then(res => {
                if (res.isConfirmed) {
                    Luma.Update([
                        {
                            query: `UPDATE dtr_interns SET status = :status WHERE id = :id`,
                            params: { status: "Finished", id: internId }
                        },
                        {
                            query: `UPDATE dtr_internship_details SET date_ended = :date WHERE intern = :id`,
                            params: { id: internId, date: dateToday }
                        }
                    ]).then(res => {
                        if (res.success) {
                            Luma.Alert('Success', 'Status was updated', 'success');
                            $('#internsTableFinished').DataTable().ajax.reload(null, false);
                            $('#internsTable').DataTable().ajax.reload(null, false);
                        }
                    });
                }
            });
    });

    $('#generateCoc').click(function () {
        const internId = $(this).data('id');

        Luma.FetchData({
            query: `SELECT
                        m.id as internId,
                        m.*, a.*, b.*, c.*,
                        SUM(TIME_TO_SEC(d.worked_hours) + 
                        IFNULL((SELECT SUM(TIME_TO_SEC(TIMEDIFF(p.time_out, p.time_in)))
                        FROM dtr_interns_pslip p WHERE p.dtr_id = d.id), 0)) / 3600 AS total_adjusted_hours 
                    FROM dtr_internship_details m 
                    INNER JOIN dtr_interns a ON a.id = m.intern
                    INNER JOIN dtr_universities b ON b.id = m.school
                    INNER JOIN dtr_intern_account c ON c.intern = m.intern
                    LEFT JOIN dtr_interns_dtr d ON d.intern = m.intern
                    WHERE m.intern = :id`,
            params: { id: internId }
        }).then(data => {
            const d = data[0];
            const name = `${d.fname} ${d.mname} ${d.lname}`;
            const school = `${d.school} - ${d.campus}`;
            const course = d.course;
            const totalHours = generateInternshipDetails(d.date_started, d.date_ended, d.total_adjusted_hours);
            const certificateDate = getManilaTodayCertificateDate();

            const configWord = {
                template: "cert_format.docx",
                fileName: "Certificate.docx",
                data: {
                    name,
                    course,
                    school,
                    totalHours,
                    certificateDate
                }
            };

            Luma.GenerateWord(configWord).then(response => {
                if (response.fileUrl) {
                    const link = document.createElement('a');
                    link.href = response.fileUrl;
                    link.download = configWord.fileName;
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                } else {
                    Swal.fire("Error", "Something went wrong generating the document.", "error");
                }
            });
        });
    });
});

// === TABLE HELPERS ===

function fetchInterns(status, tableSelector, isActive) {
    const query = `SELECT 
    m.*, 
    a.fname, 
    a.lname, 
    a.mname,
    SUM(IFNULL(d.workedSeconds, 0)) AS workedSeconds
FROM dtr_internship_details m
INNER JOIN dtr_interns a ON a.id = m.intern
LEFT JOIN dtr_interns_dtr d ON d.intern = m.intern
        WHERE a.status = '${status}'
        GROUP BY m.intern
        ORDER BY a.lname ASC;`;

    Luma.FetchTable(query, tableSelector, getInternColumns(isActive));
    if (isActive) filterInternsTable();
}

function getInternColumns(isActive) {
    return [
        {
            data: null,
            className: "text-center",
            render: (data, type, row, meta) => meta.row + 1
        },
        {
            data: null,
            render: row => {
                const mname = row.mname ? row.mname + "." : "";
                return `${row.lname}, ${row.fname} ${mname}`;
            }
        },
        {
            data: "date_started",
            render: formatDate
        },
        ...(isActive
            ? [{
                  data: "workedSeconds",
                  render: formatDurationToSeconds
              },
              {
                  data: "target_hours",
                  render: data => `${data} Hours`
              },
              {
                    data: null,
                    render: row => {
                        const workedSeconds = parseInt(row.workedSeconds, 10) || 0;
                        const targetSeconds = (parseFloat(row.target_hours) || 0) * 3600;
                        const isCompleted = workedSeconds >= targetSeconds;
                
                        return isCompleted
                            ? `<div class="text-center">
                                   <button class="btn btn-success btn-sm fw-bold" id="approveBtn" data-id="${row.intern}">Approve</button>
                               </div>`
                            : `<div class="text-center">
                                   <span class="badge bg-warning px-3 py-2">Pending</span>
                               </div>`;
                    }
                }]
            : [{
                  data: "date_ended",
                  render: formatDate
              },
              {
                  data: "workedSeconds",
                  render: formatDurationToSeconds
              },
              {
                  data: "target_hours",
                  render: data => `${data} Hours`
              },
              {
                  data: null,
                  render: () => `<span class="badge bg-success px-3 py-2">Finished</span>`
              }]
        ),
        {
            data: "intern",
            orderable: false,
            render: (data, type, row) => `
                <div class="d-flex flex-inline align-items-center gap-2">
                    <button class="btn btn-primary btn-md square-btn w-100 view-details-btn"
                            id="viewInternDetailsBtn"
                            data-id="${data}" 
                            data-scc="${row.scc}"
                            title="View Details">
                        <i class="bi bi-eye"></i>
                    </button>
                </div>`
        }
    ];
}


function filterInternsTable() {
    var table = $('#internsTable').DataTable();
    $('input[name="filterOptions"]').on('change', function () {
        var filterValue = $(this).val();
        if (filterValue === "all") {
            table.column(5).search("").draw(); // Show all
        } else if (filterValue === "approve") {
            table.column(5).search("Approve").draw(); // Exact match for "Completed"
        } else if (filterValue === "pending") {
            table.column(5).search("Pending").draw(); // Exact match for "Pending"
        }
    });
}

function getInternProfileDetails(id) {
    Luma.FetchData({
        query: `SELECT
        m.id as internId,
        m.*, 
        a.*,
        b.*,
        c.*,
        SUM( TIME_TO_SEC(d.worked_hours) + IFNULL(( SELECT SUM(TIME_TO_SEC(TIMEDIFF(p.time_out, p.time_in)))FROM dtr_interns_pslip p WHERE p.dtr_id = d.id ), 0) ) / 3600 AS total_adjusted_hours 
        FROM dtr_internship_details m 
        INNER JOIN dtr_interns a ON a.id = m.intern
        INNER JOIN dtr_universities b ON b.id = m.school
        INNER JOIN dtr_intern_account c ON c.intern = m.intern
        LEFT JOIN dtr_interns_dtr d ON d.intern = m.intern
        WHERE m.intern = :id`,
        params: {
            id: id
        }
    }).then(data => {
        console.log(data);
        var data = data[0];

        $('#intern-fname').val(data.fname || '');
        $('#intern-lname').val(data.lname || '');
        $('#intern-mname').val(data.mname || '');
        $('#intern-sex').val(data.sex || '');
        $('#intern-birthdate').val(formatDate(data.birthdate) || '');

        // ✅ Fix Address Format: Ensure it starts with "Brgy."
        var formattedAddress = `Brgy. ${data.address_brgy || ''}, ${data.address_municipality || ''}, ${data.address_province || ''}, ${data.zip_code || ''}`;
        $('#intern-address').val(formattedAddress);

        $('#intern-school').val(data.school || '');
        $('#intern-course').val(data.course || '');
        $('#intern-email').text(data.email + " - " + data.contact_no || '');
        $('#intern-name').text(`${data.fname || ''} ${data.lname || ''}`);
        $('#viewPdsBtn').attr("href", "https://iis.cscro8.com/admin/uploads/pds/" + data.pds_file);

        //console.log("Profile Pic Path:", data.profile_pic);

        $('#intern-profile-pic').attr('src', data.profile_pic ? `https://iis.cscro8.com/admin/uploads/profilePics/${data.profile_pic}` : '../uploads/profilePics/.png');
        $('#viewDtrBtn').attr('data-id', id);
        console.log('b' + id);
        let status = data.total_adjusted_hours >= data.target_hours ? "Completed" : "Pending";
        if (data.status === "Finished") {
            $('#generateCoc').prop('disabled', false); // Enable button
            $('#generateCoc').data('id', id); // Use .data() instead of .attr()
            $('#generateCoc').data('name', data.fname); // Use .data() for name as well
        } else {
            $('#generateCoc').prop('disabled', true); // Disable button
            $('#generateCoc').removeData('id'); // Remove data when disabled
            $('#generateCoc').removeData('name');
        }

        $('#internDetailsModal').modal('show');
    });
}

function internsDtrTable(userId) {
    console.log(userId);
    $('#internsDtrTable').DataTable().clear().destroy();
    const columns = [
        { 
            "data": "dtr_users_day",
            "render": function(data) {
                return data ? data : "-";
            }
        },
        { 
            "data": "dtr_users_date",
            "render": function(data) {
                return data ? formatDate(data) : "-";
            }
        },
        {
            "data": "dtr_users_time_in",
            "render": function (data) {
                return data ? formatTime(data) : "-";
            }
        },
        {
            "data": "dtr_users_break_out",
            "render": function (data) {
                return data ? formatTime(data) : "-";
            }
        },
        {
            "data": "dtr_users_break_in",
            "render": function (data) {
                return data ? formatTime(data) : "-";
            }
        },
        {
            "data": "dtr_users_time_out",
            "render": function (data) {
                return data ? formatTime(data) : "-";
            }
        },
        {
            "data": "worked_hours",
            "render": function(data, type, row) {
                if (!data && !row.adjusted_worked_hours) return "-";
                
                if (String(data) === String(row.adjusted_worked_hours)) {
                    return formatDurationToSeconds(row.workedSeconds);
                } else {
                    return `<span class="text-danger" title="Total Pass Slip: ${row.total_pass_slip_seconds}">
                                ${formatDurationToSeconds(row.workedSeconds)} 
                                (w/ Pass Slip: ${formatTimeToHoursMinutes(row.total_pass_slip_seconds)})
                            </span>`;
                }
                
                //
            }
        },
        {
            "data": "accomplishment",
            "render": function(data) {
                return data ? data : "-";
            }
        },
        {
            "data": "dtr_users_remarks",
            "render": function(data) {
                return data ? data : "-";
            }
        }
    ];    

    const query = `SELECT 
    dtr_interns_dtr.*,
    dtr_internship_details.target_hours,

    -- Total Pass Slip Duration (in seconds)
    IFNULL((
        SELECT SUM(
            TIME_TO_SEC(
                TIMEDIFF(time_out, time_in)
            )
        )
        FROM dtr_interns_pslip 
        WHERE dtr_id = dtr_interns_dtr.id
    ), 0) AS total_pass_slip_seconds

FROM dtr_interns_dtr
INNER JOIN dtr_interns 
    ON dtr_interns.id = dtr_interns_dtr.intern
INNER JOIN dtr_internship_details 
    ON dtr_internship_details.intern = dtr_interns.id
WHERE dtr_interns_dtr.intern = ${userId}
ORDER BY dtr_users_date DESC;
`;
    Luma.FetchTable(query, '#internsDtrTable', columns);
}

function formatDurationToSeconds(input) {
    // Handle null/undefined/empty values early
    if (input === null || input === undefined || input === '') {
        return "0 Hours and 0 Minutes";
    }

    // Trim and attempt to parse as number
    const sanitized = typeof input === 'string' ? input.trim() : input;
    const seconds = parseInt(sanitized, 10);

    // Final validation
    if (isNaN(seconds) || seconds < 0) {
        return "0 Hours and 0 Minutes";
    }

    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);

    const hourLabel = hours === 1 ? "Hour" : "Hours";
    const minuteLabel = minutes === 1 ? "Minute" : "Minutes";

    return `${hours} ${hourLabel} and ${minutes} ${minuteLabel}`;
}



function formatTimeToHoursMinutes(secondsStr) {
    if (!secondsStr || isNaN(secondsStr.trim())) {
        return "Empty";
    }

    const totalSeconds = parseInt(secondsStr.trim(), 10);
    const totalMinutes = Math.floor(totalSeconds / 60);
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;

    return `${hours} Hours ${minutes} Minutes`;
}


function formatDate(data) {
    if (!data) return ""; // Handle empty dates
    let dateObj = new Date(data);
    let options = { year: "numeric", month: "long", day: "numeric" };
    return dateObj.toLocaleDateString("en-US", options);
}

function formatHoursToHoursAndMinutes(decimalHours) {
    const hours = Math.floor(decimalHours);
    const minutes = Math.round((decimalHours - hours) * 60);

    return `${hours} Hour${hours !== 1 ? 's' : ''} and ${minutes} Minute${minutes !== 1 ? 's' : ''}`;
}

function formatTime(time) {
    if (!time || time === "00:00:00") return "";
    let [hours, minutes] = time.split(":");
    let period = hours >= 12 ? "PM" : "AM";
    hours = hours % 12 || 12; // Convert 0 to 12 for 12 AM
    return `${hours}:${minutes} ${period}`;
}

function formatDateToWords(dateStr) {
    const date = new Date(dateStr);
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return date.toLocaleDateString('en-US', options);
}

function numberToWords(num) {
    const words = [
        'Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
        'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen',
        'Seventeen', 'Eighteen', 'Nineteen'
    ];
    const tens = [
        '', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'
    ];

    if (num < 20) return words[num];
    if (num < 100) return tens[Math.floor(num / 10)] + (num % 10 !== 0 ? '-' + words[num % 10] : '');
    if (num < 1000) {
        const rem = num % 100;
        return words[Math.floor(num / 100)] + ' hundred' + (rem ? ' ' + numberToWords(rem).toLowerCase() : '');
    }

    return num.toString(); // fallback
}

function generateInternshipDetails(dateStarted, dateEnded, totalHours) {
    const dateStartFormatted = formatDateToWords(dateStarted);
    const dateEndFormatted = formatDateToWords(dateEnded);
    
    const numericHours = Math.floor(Number(totalHours));
    const totalHoursWords = numberToWords(numericHours);

    return `from ${dateStartFormatted} to ${dateEndFormatted} for a total of ${totalHoursWords} (${Math.floor(totalHours)}) hours.`;
}

function getSuperscriptSuffix(day) {
    if (day >= 11 && day <= 13) return 'th';
    switch (day % 10) {
        case 1: return 'st';
        case 2: return 'nd';
        case 3: return 'rd';
        default: return 'th';
    }
}

function getManilaTodayCertificateDate() {
    // Use Manila timezone (Asia/Manila)
    const options = { timeZone: 'Asia/Manila' };
    const now = new Date(new Date().toLocaleString('en-US', options));

    const day = now.getDate();
    const suffix = getSuperscriptSuffix(day);
    const month = now.toLocaleString('en-US', { month: 'long', timeZone: 'Asia/Manila' });
    const year = now.getFullYear();

    return `this ${day}${suffix} day of ${month} ${year}`;
}
