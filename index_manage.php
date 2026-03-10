<?php
session_start();
require 'connect.php';
?>

<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="utf-8">
    <meta content="width=device-width, initial-scale=1.0" name="viewport">

    <title>CSC RO VIII - IIS</title>
    <meta content="" name="description">
    <meta content="" name="keywords">

    <?php 
        require 'css_vendor.html';
    ?>
</head>

<body>
<?php include 'inc/header.php' ?>
    <?php include 'inc/sidebar.php' ?>

    <main id="main" class="main">
        <div class="card">
            <div class="card-body">
                <ul class="nav nav-tabs mt-3" id="myTab" role="tablist">
                    <li class="nav-item" role="presentation">
                        <button class="nav-link active" id="universities-tab" data-bs-toggle="tab"
                            data-bs-target="#universities-panel" type="button" role="tab"
                            aria-controls="universities-panel" aria-selected="true"><i class="bi bi-building"></i>
                            Universities
                        </button>
                    </li>
                    <li class="nav-item" role="presentation">
                        <button class="nav-link" id="supervisors-tab" data-bs-toggle="tab"
                            data-bs-target="#supervisors-panel" type="button" role="tab"
                            aria-controls="supervisors-panel" aria-selected="false"><i class="bi bi-person"></i> 
                            Intern Supervisor
                        </button>
                    </li>
                </ul>

                <div class="tab-content" id="myTabContent">
                    <div class="tab-pane fade show active" id="universities-panel" role="tabpanel"
                        aria-labelledby="universities-tab" tabindex="0">
                        <!-- School Section (VISIBLE BY DEFAULT) -->
                        <div id="schoolSection">
                            <div class="card-title mt-2">
                                <h4>List of Schools/Universities</h4>
                            </div>

                            <button type="button" class="btn btn-primary mb-3" data-bs-toggle="modal"
                                data-bs-target="#registerSchool" id="registerSchoolBtn">
                                <i class="bi bi-building-add"></i> Register School
                            </button>

                            <table
                                class="table table-bordered table-striped table-select table-responsive text-capitalize"
                                id="schoolTable" style="width: 100%;">
                                <thead>
                                    <tr>
                                        <th class="text-center vertical-align">#</th>
                                        <th class="text-center vertical-align">School</th>
                                        <th class="text-center vertical-align">Campus</th>
                                        <th class="text-center vertical-align">Address</th>
                                        <th class="text-center vertical-align">MOA</th>
                                        <th class="text-center vertical-align">Action</th>
                                    </tr>
                                </thead>
                                <tbody class="text-uppercase">

                                </tbody>
                            </table>
                        </div>
                    </div>
                    <div class="tab-pane fade" id="supervisors-panel" role="tabpanel" aria-labelledby="supervisors-tab"
                        tabindex="0">
                        <div id="supervisorSection">
                            <div class="card-title mt-2">
                                <h4>List of Immediate Supervisors</h4>
                            </div>

                            <button type="button" class="btn btn-primary mb-3" id="manageSiBtn">
                                <i class="bi bi-person-plus"></i> Manage Supervisors
                            </button>

                            <div class="table-responsive">
                                <table class="table table-bordered table-striped text-center text-capitalize" id="supervisorTable" style="width: 100%;">
                                    <thead>
                                        <tr>
                                            <th class="text-center" style="vertical-align: middle;">#</th>
                                            <th class="text-center" style="vertical-align: middle;">Name</th>
                                            <th class="text-center" style="vertical-align: middle;">Position</th>
                                            <th class="text-center" style="vertical-align: middle;">Division</th>
                                        </tr>
                                    </thead>
                                    <tbody class="text-uppercase">

                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    </main>

    <!-- Register School Modal -->
    <div class="modal fade" id="registerSchool" tabindex="-1" aria-labelledby="registerSchoolLabel" aria-hidden="true">
        <div class="modal-dialog">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title" id="registerSchoolLabel">Register School</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                </div>
                <div class="modal-body">
                    <form id="registerSchoolForm">
                        <div class="mb-3">
                            <label for="school" class="form-label">School</label>
                            <input type="text" class="form-control" id="school" name="school">
                        </div>
                        <div class="mb-3">
                            <label for="campus" class="form-label">Campus</label>
                            <input type="text" class="form-control" id="campus" name="campus">
                        </div>
                        <div class="mb-3">
                            <label for="address" class="form-label">Address</label>
                            <input type="text" class="form-control" id="address" name="address">
                        </div>
                        <button type="button" id="registerSchoolBTN" class="btn btn-success w-100">
                            <i class="bi bi-building-add"></i> Register
                        </button>
                    </form>
                </div>
            </div>
        </div>
    </div>

    <!-- Create Immediate Supervisor Modal -->
    <div class="modal fade" id="registerSupervisor" tabindex="-1" aria-labelledby="registerSupervisorLabel" aria-hidden="true">
        <div class="modal-dialog">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title" id="registerSupervisorLabel">Register Immediate Supervisor</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                </div>
                <div class="modal-body">
                    <form id="registerSupervisorForm">
                        <div class="mb-3">
                            <label for="division" class="form-label">Division</label>
                            <select class="form-select" id="division" name="division" required>
                                <option selected hidden>-- Select Division --</option>
                                <?php
                                    $stmt = $conn->prepare("SELECT id, division_name FROM dtr_division ORDER BY division_name ASC");
                                    $stmt->execute();
                                    $divisions = $stmt->fetchAll(PDO::FETCH_ASSOC);

                                    foreach ($divisions as $row) {
                                        echo '<option value="'.$row['id'].'">'.$row['division_name'].'</option>';
                                    }
                                ?>
                            </select>
                        </div>
                        
                        <!-- Name and Position fields (Initially Hidden) -->
                        <div id="supervisorDetails" style="display: none;">
                            <div class="mb-3">
                                <label for="name" class="form-label">Supervisor Name</label>
                                <input type="text" class="form-control" id="name" name="name" required>
                            </div>
                            <div class="mb-3">
                                <label for="position" class="form-label">Position</label>
                                <input type="text" class="form-control" id="position" name="position" required>
                            </div>
                        </div>

                        <button type="button" id="registerSupervisorBTN" class="btn btn-success w-100">
                            <i class="bi bi-person-plus"></i> Register
                        </button>
                    </form>
                </div>
            </div>
        </div>
    </div>

    <!-- Edit Schools Modal -->
    <div class="modal fade" id="editModal" tabindex="-1" aria-labelledby="editModalLabel" aria-hidden="true">
        <div class="modal-dialog">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title" id="editModalLabel">Edit School</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                </div>
                <div class="modal-body">
                    <form id="editForm">
                        <input type="hidden" id="editId">
                        <div class="mb-3">
                            <label for="editSchool" class="form-label">School Name</label>
                            <input type="text" class="form-control" id="editSchool" required>
                        </div>
                        <div class="mb-3">
                            <label for="editCampus" class="form-label">Campus</label>
                            <input type="text" class="form-control" id="editCampus" required>
                        </div>
                        <div class="mb-3">
                            <label for="editAddress" class="form-label">Address</label>
                            <input type="text" class="form-control" id="editAddress" required>
                        </div>
                        <button type="submit" class="btn btn-primary">Save Changes</button>
                    </form>
                </div>
            </div>
        </div>
    </div>

    <!-- Modal for Viewing MOA -->
    <div class="modal fade" id="viewMOAModal" tabindex="-1" aria-labelledby="viewMOAModalLabel" aria-hidden="true"
        data-id="">
        <div class="modal-dialog modal-lg">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title" id="viewMOAModalLabel">MOA Details</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                </div>
                <div class="modal-body">
                    <div class="mb-3">
                        <button id="uploadMOABtn" class="btn btn-primary mt-2">
                            <i class="bi bi-file-earmark-arrow-up"></i> Upload MOA
                        </button>
                    </div>
                    <div class="table-responsive">
                    <table id="moaTable" class="table table-bordered table-striped w-100">
                        <thead>
                            <tr>
                                <th style="text-align: center; vertical-align: middle;">#</th>
                                <th style="text-align: center; vertical-align: middle;">MOA View</th>
                                <th style="text-align: center; vertical-align: middle;">Date Valid</th>
                                <th style="text-align: center; vertical-align: middle;">Status</th>
                                <th style="text-align: center; vertical-align: middle;">Action</th>
                            </tr>
                        </thead>
                        <tbody class="text-center">
                            <!-- Data will be populated here -->
                        </tbody>
                    </table>
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
                </div>
            </div>
        </div>
    </div>

    <?php 
        require 'js_vendor.html';
    ?>
    <script src="LumaFramework/LumaFramework.js"></script>
    <script src="js/manage.js"></script>

    <!-- ======= Footer ======= -->
    <?php include 'inc/footer.php' ?>


    <!-- End Footer -->
    <a href="#" class="back-to-top d-flex align-items-center justify-content-center">
        <i class="bi bi-arrow-up-short"></i>
    </a>
</body>

</html>