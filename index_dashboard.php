<?php
    require_once __DIR__ . '/../includes/session.php'; 
    require_once __DIR__ . '/../includes/connect.php';
    include_once __DIR__ . '/../imis_include.php';
    
?>
<!DOCTYPE html>
<html lang="en">

<head>
    <meta content="width=device-width, initial-scale=1.0" name="viewport">
    <meta name="google-adsense-account" content="ca-pub-3391076214590798">
    <meta charset="utf-8">
    <meta name="author" content="CSCRO8-ITG">
    <?php
    require 'css_vendor.html';
    ?>

    <title>CSC RO VIII - IIS</title>

    <style>
        #usertable td {
            text-transform: capitalize;
        }
    </style>
</head>

<body>

    <?php imis_include ('header_js') ?>
    <?php include 'inc/sidebar.php' ?>


    <main id="main" class="main">
        <div class="card">
            <div class="card-body">
                <div class="card-title">
                    <h4 class="fw-bold text-uppercase text-secondary">List of Interns</h4>
                </div>

                <ul class="nav nav-tabs" id="myTab" role="tablist">
                    <li class="nav-item" role="presentation">
                        <button class="nav-link active" id="home-tab" data-bs-toggle="tab"
                            data-bs-target="#home-tab-pane" type="button" role="tab" aria-controls="home-tab-pane"
                            aria-selected="true">Active Interns</button>
                    </li>
                    <li class="nav-item" role="presentation">
                        <button class="nav-link" id="profile-tab" data-bs-toggle="tab"
                            data-bs-target="#profile-tab-pane" type="button" role="tab" aria-controls="profile-tab-pane"
                            aria-selected="false">Finished Interns</button>
                    </li>
                </ul>
                <div class="tab-content" id="myTabContent">
                    <div class="tab-pane fade show active" id="home-tab-pane" role="tabpanel" aria-labelledby="home-tab"
                        tabindex="0">
                        <!-- Radio Buttons for Filtering -->
                        <div class="mt-3 mb-3">
                            <div class="btn-group" role="group" aria-label="Filter CoC">
                                <input type="radio" class="btn-check" name="filterOptions" id="filterAll" value="all"
                                    autocomplete="off" checked>
                                <label class="btn btn-outline-primary" for="filterAll">All</label>

                                <input type="radio" class="btn-check" name="filterOptions" id="filterApproval"
                                    value="approve" autocomplete="off">
                                <label class="btn btn-outline-primary" for="filterApproval">For Approval</label>

                                <input type="radio" class="btn-check" name="filterOptions" id="filterPending"
                                    value="pending" autocomplete="off">
                                <label class="btn btn-outline-primary" for="filterPending">Pending</label>
                            </div>
                        </div>

                        <!-- Interns Table -->
                        <div class="table-responsive">
                            <table class="table table-bordered table-striped text-capitalize w-100" name="internsTable"
                                id="internsTable">
                                <thead>
                                    <tr>
                                        <th class="text-center vertical-align">#</th>
                                        <th class="text-center vertical-align">Intern's Name</th>
                                        <th class="text-center vertical-align">Date Started</th>
                                        <th class="text-center vertical-align">Rendered Hours</th>
                                        <th class="text-center vertical-align">Target Hours</th>
                                        <th class="text-center vertical-align">Status of CoC</th>
                                        <th class="text-center vertical-align">Action</th>
                                    </tr>
                                </thead>
                                <tbody class="text-uppercase text-center">
                                    <tr>

                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <div class="tab-pane fade" id="profile-tab-pane" role="tabpanel" aria-labelledby="profile-tab"
                        tabindex="0">
                        <div class="table-responsive mt-3">
                            <table class="table table-bordered table-striped table-select text-capitalize w-100"
                                name="internsTableFinished" id="internsTableFinished">
                                <thead>
                                    <tr>
                                        <th class="text-center vertical-align">#</th>
                                        <th class="text-center vertical-align">Intern's Name</th>
                                        <th class="text-center vertical-align">Date Started</th>
                                        <th class="text-center vertical-align">Date Ended</th>
                                        <th class="text-center vertical-align">Rendered Hours</th>
                                        <th class="text-center vertical-align">Target Hours</th>
                                        <th class="text-center vertical-align">Status</th>
                                        <th class="text-center vertical-align">Action</th>
                                    </tr>
                                </thead>
                                <tbody class="text-center text-uppercase">
                                    <tr>

                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    </main>

    <!---------------- Modals Here ---------------->
    <!-- View Intern Details Modal -->
    <div class="modal fade" id="internDetailsModal" tabindex="-1" aria-labelledby="internDetailsLabel"
        aria-hidden="true">
        <div class="modal-dialog modal-xl">
            <!-- Extra-wide modal -->
            <div class="modal-content">
                <div class="modal-header bg-primary text-white">
                    <h5 class="modal-title text-uppercase fw-bold" id="internDetailsLabel"><i class="bi bi-person-check-fill"></i> Intern Profile</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                </div>
                <div class="modal-body">
                    <div class="container-fluid">
                        <div class="row">
                            <!-- Profile Picture & Name -->
                            <div class="col-md-4 text-center">
                                <img id="intern-profile-pic" src=""
                                    class="img-fluid rounded-circle border shadow-sm mb-3"
                                    style="width: 200px; height: 200px; object-fit: cover;">
                                <h4 id="intern-name"></h4>
                                <p id="intern-email" class="text-muted"></p>
                                <div class="d-grid gap-2 d-md-block">
                                    <a href="" class="btn btn-primary btn-sm" target="_blank" id="viewPdsBtn">
                                        <i class="bi bi-file-earmark-pdf"></i> View PDS
                                    </a>
                                    <button class="btn btn-primary btn-sm" id="viewDtrBtn" data-id="">
                                        <i class="bi bi-stopwatch"></i> View DTR
                                    </button>
                                    <button class="btn btn-primary btn-sm" id="generateCoc" data-id="" name="" disabled>
                                        <i class="bi bi-file-earmark-arrow-down"></i> Generate COC
                                    </button>
                                </div>

                            </div>
                            <!-- Details Section (No Scroll) -->
                            <div class="col-md-8">
                                <div class="row">
                                    <div class="col-md-6">
                                        <div class="mb-3">
                                            <label class="form-label">First Name</label>
                                            <input type="text" class="form-control text-uppercase" id="intern-fname" readonly>
                                        </div>
                                        <div class="mb-3">
                                            <label class="form-label">Last Name</label>
                                            <input type="text" class="form-control text-uppercase" id="intern-lname" readonly>
                                        </div>
                                    </div>

                                    <div class="col-md-6">
                                        <div class="mb-3">
                                            <label class="form-label">Birthdate</label>
                                            <input type="text" class="form-control text-uppercase" id="intern-birthdate" readonly>
                                        </div>
                                        <div class="mb-3">
                                            <label class="form-label">Address</label>
                                            <input type="text" class="form-control text-uppercase" id="intern-address" readonly>
                                        </div>
                                    </div>

                                    <div class="col-md-4">
                                        <div class="mb-3">
                                            <label class="form-label">Middle Name</label>
                                            <input type="text" class="form-control text-uppercase" id="intern-mname" readonly>
                                        </div>
                                        <div class="mb-3">
                                            <label class="form-label">Sex</label>
                                            <input type="text" class="form-control text-uppercase" id="intern-sex" readonly>
                                        </div>
                                    </div>

                                    <div class="col-md-8">
                                        <div class="mb-3">
                                            <label class="form-label">School</label>
                                            <input type="text" class="form-control text-uppercase" id="intern-school" readonly>
                                        </div>
                                        <div class="mb-3">
                                            <label class="form-label">Course</label>
                                            <input type="text" class="form-control text-uppercase" id="intern-course" readonly>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <!-- Interns Dtr Modal -->
    <div class="modal fade" id="timeLogModal" tabindex="-1" aria-labelledby="timeLogModalLabel" aria-hidden="true">
        <div class="modal-dialog modal-xl modal-dialog-scrollable">
            <!-- Extra-large modal for better table fit -->
            <div class="modal-content">
                <div class="modal-header bg-primary text-uppercase text-white">
                    <h5 class="modal-title fw-bold" id="timeLogModalLabel"><i class="bi bi-calendar-range"></i> Time Log's</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                </div>
                <div class="modal-body">
                    <div class="section table-responsive">
                        <table class="table table-bordered table-striped table-select" id="internsDtrTable"
                            style="width: 100%;">
                            <thead>
                                <tr>
                                    <th class="text-center vertical-align" rowspan="2">Day</th>
                                    <th class="text-center vertical-align" rowspan="2">Date</th>
                                    <th class="text-center vertical-align" colspan="2">Morning</th>
                                    <th class="text-center vertical-align" colspan="2">Afternoon</th>
                                    <th class="text-center vertical-align" rowspan="2">Worked Hours</th>
                                    <th class="text-center vertical-align" rowspan="2">Accomplishments</th>
                                    <th class="text-center vertical-align" rowspan="2">Insights</th>
                                </tr>
                                <tr>
                                    <th class="text-center vertical-align">Time In</th>
                                    <th class="text-center vertical-align">Break Out</th>
                                    <th class="text-center vertical-align">Break In</th>
                                    <th class="text-center vertical-align">Time Out</th>
                                </tr>
                            </thead>
                            <tbody class="text-center">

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
    <script src="js/dashboard.js"></script>

    <!-- ======= Footer ======= -->
    <?php include 'inc/footer.php' ?>
    <!-- End Footer -->
    <a href="#" class="back-to-top d-flex align-items-center justify-content-center">
        <i class="bi bi-arrow-up-short"></i>
    </a>
</body>

</html>