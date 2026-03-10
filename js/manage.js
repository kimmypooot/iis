$(document).ready(function () {
    fetchSchool();
    fetchSupervisor();

    $(document).on('click', '#editSchoolBtn', function () {
        var id = $(this).data('id');
        $('#editId').val(id);
    
        var rowData = $('#schoolTable').DataTable().row($(this).parents('tr')).data();
        if (rowData) {
            $('#editSchool').val(rowData.school);
            $('#editCampus').val(rowData.campus);
            $('#editAddress').val(rowData.address);
        }
        $('#editModal').modal('show');
    
        $('#editForm').submit(function (e) {
            e.preventDefault();

            Luma.Update([{
                query: `UPDATE dtr_universities SET 
                school = :school,
                campus = :campus,
                address = :address WHERE id = :id`,
                params: {
                    id: $('#editId').val(),
                    school: $('#editSchool').val(),
                    campus: $('#editCampus').val(),
                    address: $('#editAddress').val()
                }
            }]).then(res => {
                if (res.success) {
                    Luma.Alert('Success', 'Updated successfully', 'success');
                    $('#schoolTable').DataTable().ajax.reload(null, false);
                }
                else {
                    Luma.Alert('Success', res.message, 'success');
                }
            });
        });
    });

    $(document).on('click', '#registerSchoolBTN', function(e) {
        e.preventDefault();

        Luma.Insert([{
            query: `INSERT INTO dtr_universities (school, campus, address) VALUES(:school, :campus, :address)`,
            params: {
                school: $('#school').val(),
                campus: $('#campus').val(),
                address: $('#address').val()
            }
        }]).then(res => {
            if (res.success) {
                Luma.Alert('Success', 'Created successfully', 'success');
                $('#schoolTable').DataTable().ajax.reload(null, false);
            }
            else {
                Luma.Alert('Success', res.message, 'success');
            }
        })
    });

    $(document).on('click', '#deleteSchoolBtn', function () {
        var id = $(this).data('id');
    
        Swal.fire({
            title: 'Are you sure?',
            text: 'This action cannot be undone!',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Yes, delete it!'
        }).then((result) => {
            if (result.isConfirmed) {
                Luma.Delete([{
                    query: `DELETE FROM dtr_universities WHERE id = :id`,
                    params: {
                        id: id
                    }
                }]).then(res => {
                    if (res.success) {
                        Luma.Alert('Success', 'Deleted successfully', 'success');
                        $('#schoolTable').DataTable().ajax.reload(null, false);
                    }
                    else {
                        Luma.Alert('Success', res.message, 'success');
                    }
                })
            }
        });
    });

    $(document).on('click', '#viewMoaBtn', function () {
        var id = $(this).data('id');
        $('#viewMOAModal').data('id', id).modal('show');
        $('#moaTable').DataTable().clear().destroy();
        const columns = [
            {
                data: null,
                className: "text-center",
                render: function (data, type, row, meta) {
                    return meta.row + 1;
                }
            },
            { 
                data: "moa",
                render: function(data) {
                    return `<button class="btn btn-primary btn-sm view-moa" id="viewPdfMoaBtn" data-moa="${data}">
                                    <i class="bi bi-file-earmark-pdf"></i> View
                                </button>`;
                }
            },
            { 
                data: null,
                render: function(data, type, row) {
                    return `${dateFormat(row.date_valid_from)} - ${dateFormat(row.date_valid_to)}`;
                }
            },
            { 
                data: "date_valid_to", 
                render: function(data) {
                    return validateMoa(data);
                }
            },
            {
                data: null,
                orderable: false,
                render: function (data, type, row) {
                    return `
                    <button class="btn btn-danger btn-sm delete-moa-btn" id="deletePdfMoaBtn" data-id="${row.id}">
                        <i class="bi bi-trash"></i> Delete
                    </button>`;
                }
            }
        ];

        const query = `SELECT id, moa, date_valid_from, date_valid_to FROM dtr_moa WHERE universities = ${id}`;
        Luma.FetchTable(query, '#moaTable', columns);
    });

    $(document).on('click', '#viewPdfMoaBtn', function () {
        let moaFile = $(this).data("moa");
    
        if (moaFile) {
            let pdfPath = `uploads/moa/${moaFile}`;
            window.open(pdfPath, "_blank");
        } else {
            alert("No MOA file available.");
        }
    });

    $(document).on('click', '#uploadMOABtn', function () {
        Swal.fire({
            title: 'Upload MOA',
            html: `
                <div style="text-align: left;">
                    <label class="form-label">Select MOA File:</label>
                    <input type="file" id="moaFileInput" class="form-control" accept=".pdf">
                    <label class="form-label mt-2">Date From:</label>
                    <input type="date" id="moaDateFrom" class="form-control">
                    <label class="form-label mt-2">Date To:</label>
                    <input type="date" id="moaDateTo" class="form-control">
                </div>
            `,
            showCancelButton: true,
            confirmButtonText: 'Upload',
            cancelButtonText: 'Cancel',
            preConfirm: () => {
                const file = document.getElementById('moaFileInput').files[0];
                const dateFrom = document.getElementById('moaDateFrom').value;
                const dateTo = document.getElementById('moaDateTo').value;
    
                if (!file) {
                    Swal.showValidationMessage('Please select a file');
                    return false;
                }
                if (!dateFrom || !dateTo) {
                    Swal.showValidationMessage('Please select both Date From and Date To');
                    return false;
                }
                if (new Date(dateFrom) >= new Date(dateTo)) {
                    Swal.showValidationMessage('Date To must be later than Date From');
                    return false;
                }
    
                return { file, dateFrom, dateTo };
            }
        }).then((result) => {
            if (result.isConfirmed) {
                const config = {
                    file: '#moaFileInput',
                    location: 'uploads/moa',
                    name: generateRandomFilename()
                }
                Luma.Upload(config).then(res => {
                    if (res.success) {
                        Luma.Insert([{
                            query: `INSERT INTO dtr_moa (universities, moa, date_valid_from, date_valid_to)
                                    VALUES (:uni, :moa, :from, :to);`,
                            params: {
                                uni: $('#viewMOAModal').data('id'),
                                moa: res.fileName,
                                from: result.value.dateFrom,
                                to: result.value.dateTo
                            }
                        }]).then(res => {
                            if (res.success) {
                                Luma.Alert('Success', 'Moa has been saved', 'success');
                                $('#moaTable').DataTable().ajax.reload();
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
        });
    });

    $(document).on('click', '#deletePdfMoaBtn', function () {
        var id = $(this).data('id');
        Swal.fire({
            title: 'Are you sure?',
            text: 'This action cannot be undone!',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Yes, delete it!'
        }).then((result) => {
            if (result.isConfirmed) {
                Luma.Delete([{
                    query: `DELETE FROM dtr_moa WHERE id = :id`,
                    params: {
                        id: id
                    }
                }]).then(res => {
                    if (res.success) {
                        Luma.Alert('Success', 'Moa has been deleted', 'success');
                        $('#moaTable').DataTable().ajax.reload();
                    }
                })
            }
        });
    });

    $('#manageSiBtn').click(function() {
        $('#registerSupervisor').modal('show');
    });

    $("#division").on("change", function () {
        const divisionId = $(this).val();
        const $supervisorDetails = $("#supervisorDetails");
        const $nameInput = $("#name");
        const $positionInput = $("#position");

        if (divisionId) {
            $supervisorDetails.show(); // Show the supervisor fields

            Luma.FetchData({
                query: `SELECT name, position FROM dtr_is WHERE division = :div`,
                params: {
                    div: divisionId
                }
            }).then(data => {
                if (data.length !== 0) {
                    let res = data[0];
                    $nameInput.val(res.name).prop("readonly", false);
                    $positionInput.val(res.position).prop("readonly", false);
                }
                else {
                    $nameInput.val("").prop("readonly", false);
                    $positionInput.val("").prop("readonly", false);
                }
            })    
        } else {
            $supervisorDetails.hide(); // Hide fields if no division is selected
        }
    });

    $("#registerSupervisorBTN").click(function () {
        let division = $("#division").val();
        let name = $("#name").val().trim();
        let position = $("#position").val().trim();
        

        if (!division || !name || !position) {
            Swal.fire("Warning", "Please fill in all fields.", "warning");
            return;
        }

        Luma.RunQuery([{
            query: `INSERT INTO dtr_is (division, name, position) 
            VALUES (:division, :name, :position) 
            ON DUPLICATE KEY UPDATE 
            name = VALUES(name), 
            position = VALUES(position)`,
            params: {
                division: division,
                name: name,
                position: position
            }
        }]).then(res => {
            if (res.success) {
                Luma.Alert('Success', 'Supervisor has been updated', 'success');
                $("#registerSupervisorForm")[0].reset();  // Reset form
                $("#registerSupervisor").modal("hide");  // Hide modal
                $("#supervisorTable").DataTable().ajax.reload(null, false);
            }
            else {
                Luma.Alert('Error', res.message, 'error');
            }
        }); 
    });
});

function fetchSchool() {
    const columns = [
        {
            data: null,
            className: "text-center",
            render: function (data, type, row, meta) {
                return meta.row + 1;
            }
        },
        { data: "school" },
        { data: "campus" },
        { data: "address" },
        {
            data: "moa",
            render: function (data, type, row) {
                return `<div class="text-center">
                                <button class="btn btn-primary btn-sm view-moa-btn" id="viewMoaBtn" data-id="${row.id}">
                                    <i class="bi bi-eye"></i> View
                                </button>
                            </div>`;
            }
        },
        {
            data: null,
            orderable: false,
            render: function (data, type, row) {
                return `
                        <div class="d-flex justify-content-center gap-2">
                            <button class="btn btn-warning btn-sm edit-btn" id="editSchoolBtn" data-id="${row.id}" title="Edit">
                                <i class="bi bi-pencil-square"></i>
                            </button>
                            <button class="btn btn-danger btn-sm delete-university-btn" id="deleteSchoolBtn" data-id="${row.id}" title="Delete">
                                <i class="bi bi-trash"></i>
                            </button>
                        </div>`;
            }
        }
    ];

    const query = `SELECT * FROM dtr_universities`;
    Luma.FetchTable(query, '#schoolTable', columns)
}

function fetchSupervisor() {
    const columns = [
        {
            data: null,
            className: "text-center",
            render: function (data, type, row, meta) {
                return meta.row + 1;
            }
        },
        { data: "name" },
        { data: "position" },
        { data: "division_name" }
    ];
    const query = `SELECT * FROM dtr_is INNER JOIN dtr_division c ON c.id = dtr_is.division`;
    Luma.FetchTable(query, '#supervisorTable', columns);
}

function dateFormat(data) {
    if (!data) return "";
    let dateObj = new Date(data);
    let options = { year: "numeric", month: "long", day: "numeric" };
    return dateObj.toLocaleDateString("en-US", options);
}

function validateMoa(dateString) {
    if (!dateString) return "<span class='badge bg-secondary'>Invalid Date</span>";
    let today = new Date();
    let expiryDate = new Date(dateString);
    return expiryDate < today
        ? "<span class='badge bg-warning text-dark'>Expired</span>"
        : "<span class='badge bg-info text-white'>Valid</span>";
}

function generateRandomFilename(length = 12, extension = ".png") {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    let filename = "";
    for (let i = 0; i < length; i++) {
      filename += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return filename + extension;
  }