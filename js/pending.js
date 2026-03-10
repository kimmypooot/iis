$(document).ready(function () {
    fetchPendingInterns();

    $(document).on('click', '#viewPendingInternsDetail', function () {
        var id = $(this).data('id');
        getInternProfileDetails(id);
    });

    $(document).on('click', '#acceptBtn', function () {
        var id = $(this).data('id');

        Luma.FetchData({
            query: `SELECT * FROM dtr_division`,
            params: {}
        }).then(data => {
            if (!data || data.length === 0) {
                Swal.fire('No data found', '', 'info');
                return;
            }

            // Create dropdown options
            const options = data.map(row => `<option value="${row.id}">${row.division_name}</option>`).join('');
            const dropdownHTML = `
                <select id="divisionDropdown" class="swal2-select w-100 m-0">
                    ${options}
                </select>
            `;

            // Show SweetAlert2 modal
            Swal.fire({
                title: 'Select a Division',
                html: dropdownHTML,
                confirmButtonText: 'Submit',
                showCancelButton: true,
                preConfirm: () => {
                    const selected = document.getElementById('divisionDropdown').value;
                    return selected;
                }
            }).then((result) => {
                if (result.isConfirmed) {
                    Swal.fire(`You selected division ID: ${result.value}`);
                    Luma.Update([{
                        query: `UPDATE dtr_internship_details SET poa = :poa WHERE intern = :id`,
                        params: {
                            poa: result.value,
                            id: id
                        }
                    }]).then(res => {
                        if (res.success) {
                            Luma.FetchData({
                                query: `SELECT a.email, m.fname
                                FROM dtr_interns m
                                INNER JOIN dtr_intern_account a ON a.intern = m.id
                                WHERE intern = :id`,
                                params: {
                                    id: id
                                }
                            }).then(data => {
                                if (data.length !== 0) {
                                    let name = data[0].fname;
                                    let email = data[0].email;
                                    const username = email.split("@")[0];
                                    let password = `$2y$10$UPYc7udgiaLo73ype6CIheP8O84BUxiLvh59SerTvdz04tCwSEEpa`;
                                    Luma.Update([
                                        {
                                            query: `UPDATE dtr_intern_account SET username = :user, password = :pass WHERE intern = :id`,
                                            params: {
                                                user: username,
                                                pass: password,
                                                id: id
                                            }
                                        },
                                        {
                                            query: `UPDATE dtr_interns SET status = :status WHERE id = :id`,
                                            params: {
                                                status: 'Accepted',
                                                id: id
                                            }
                                        }
                                    ]).then(res => {
                                        if (res.success) {
                                            let toLabel = `Dear ${name}!`;
                                            let message = `
                                                <p>Your account has been <strong>approved</strong>. You can now log in.</p>
                                                <p>Username: ${username}</p>
                                                <p>Password: 12345</p>
                                                <a href="https://cscro8.online/iis/">Login Here!</a>
                                                <p>Best Regards,</p>
                                                <p>CSCRO VIII - IIS</p>`;
                                            const config = {
                                                Host: 'smtp.gmail.com',
                                                Username: 'lgsabalza@gmail.com',        // Your email
                                                Password: 'wejjzssnbxmutdxs',           // App password
                                                Port: 587,
                                                FromEmail: 'lgsabalza@gmail.com',
                                                FromName: 'CSCRO VIII - IIS',
                                                ToEmail: email,
                                                ToName: toLabel,
                                                Subject: 'Account Approved',
                                                Body: message,
                                                AltBody: message
                                            };
                                            Luma.Mailer(config).then(res => {
                                                if (res.success) {
                                                    Luma.Alert('Success', res.message, 'success');
                                                    window.location.reload();
                                                    //$('#pendingInternsTable').DataTable().ajax.reload();
                                                }
                                                else {
                                                    Luma.Alert('Error', res.message, 'error');
                                                }
                                            })
                                        }
                                        else {
                                            Luma.Alert('Error', res.message, 'error');
                                        }
                                    })
                                }
                            })
                        }
                    })
                }
            });
        })
    });

    $(document).on('click', '#rejectBtn', function () {
        var id = $(this).data('id');
        Luma.FetchData({
            query: `SELECT a.email, m.fname
            FROM dtr_interns m
            INNER JOIN dtr_intern_account a ON a.intern = m.id
            WHERE intern = :id`,
            params: {
                id: id
            }
        }).then(data => {
            if (data.length !== 0) {
                let name = data[0].fname;
                let email = data[0].email;
                Luma.Delete([{
                    query: `DELETE FROM dtr_interns WHERE id = :id`,
                    params: {
                        id: id
                    }
                }]).then(res => {
                    if (res.success) {
                        let toLabel = `Dear ${name}!`;
                        let message = `
                            <p>Your account has been <strong>rejected</strong></p>
                            <p>Best Regards,</p>
                            <p>CSCRO VIII - IIS</p>`;
                        const config = {
                            Host: 'smtp.gmail.com',
                            Username: 'lgsabalza@gmail.com',        // Your email
                            Password: 'wejjzssnbxmutdxs',           // App password
                            Port: 587,
                            FromEmail: 'lgsabalza@gmail.com',
                            FromName: 'CSCRO VIII - IIS',
                            ToEmail: email,
                            ToName: toLabel,
                            Subject: 'Account Rejected',
                            Body: message,
                            AltBody: message
                        };
                        Luma.Mailer(config).then(res => {
                            if (res.success) {
                                Luma.Alert('Success', res.message, 'success');
                                $('#pendingInternsTable').DataTable().ajax.reload();
                            }
                            else {
                                Luma.Alert('Error', res.message, 'error');
                            }
                        })
                    }
                    else {
                        Luma.Alert('Error', res.message, 'error');
                    }
                })
            }
        })
    });
});

function fetchPendingInterns() {
    const columns = [
        {
            "data": null,
            "className": "text-center",
            "render": function (data, type, row, meta) {
                return meta.row + 1; // meta.row is zero-based, so add 1
            }
        },
        {
            "data": null,
            "render": function (data, type, row) {
                let mname = "";
                if (row.mname != "") {
                    mname = row.mname + ".";
                }
                return `${row.lname}, ${row.fname} ${mname}`;
            }
        },
        {
            "data": "pds_file",
            "className": "text-center",
            "render": function (data) {
                return data
                    ? `<a href="../uploads/pds/${data}" class="btn btn-primary btn-sm" target="_blank"><i class="bi bi-file-earmark-pdf"></i> View PDS</a>`
                    : `<span class="text-muted">No File</span>`;
            }
        },
        {
            "data": null,
            "className": "text-center",
            "orderable": false,
            "render": function (data, type, row) {
                return `
                    <div class="d-flex justify-content-center gap-2">
                        <button class="btn btn-info btn-sm view-details-btn" id="viewPendingInternsDetail" data-id="${row.intern}" title="View Details">
                            <i class="bi bi-eye"></i> View Details
                        </button>
                    </div>`;
            }
        },
        {
            "data": "status",
            "className": "text-center",
            "render": function (data, type, row) {
                return `
                    <div class="d-flex justify-content-center gap-2">
                        <button class="btn btn-success btn-sm accept-btn" id="acceptBtn" data-id="${row.intern}"><i class="bi bi-check-circle"></i> Accept</button>
                        <button class="btn btn-danger btn-sm reject-btn" id="rejectBtn" data-id="${row.intern}"><i class="bi bi-x-circle"></i> Decline</button>
                    </div>`;
            }
        }
    ];

    const query = `SELECT
    m.id as internId,
    m.*, 
    a.*,
    b.*,
    c.*
    FROM dtr_internship_details m 
    INNER JOIN dtr_interns a ON a.id = m.intern
    INNER JOIN dtr_universities b ON b.id = m.school
    INNER JOIN dtr_intern_account c ON c.intern = m.intern
    WHERE a.status = 'Pending';`;

    Luma.FetchTable(query, '#pendingInternsTable', columns);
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
        $('#viewPdsBtn').attr("href", "../../iis/admin/uploads/pds/" + data.pds_file);

        //console.log("Profile Pic Path:", data.profile_pic);

        $('#intern-profile-pic').attr('src', data.profile_pic ? `../../iis/admin/uploads/profilePics/${data.profile_pic}` : '../uploads/profilePics/.png');
        $('#viewDtrBtn').attr('data-id', id);
        let status = data.total_adjusted_hours >= data.target_hours ? "Completed" : "Pending";
        if (status === "Completed") {
            $('#generateCoc').prop('disabled', false); // Enable button
            $('#generateCoc').attr('data-id', id);
            $('#generateCoc').attr('data-name', data.fname); // Ensure data-name is set
        } else {
            $('#generateCoc').prop('disabled', true); // Disable button
            $('#generateCoc').removeAttr('data-id'); // Remove attributes when disabled
            $('#generateCoc').removeAttr('data-name');
        }

        $('#internDetailsModal').modal('show');
    });
}

function formatDate(data) {
    if (!data) return ""; // Handle empty dates
    let dateObj = new Date(data);
    let options = { year: "numeric", month: "long", day: "numeric" };
    return dateObj.toLocaleDateString("en-US", options);
}