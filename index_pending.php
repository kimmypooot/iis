<?php
session_start();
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
    <?php include 'inc/header.php' ?>
    <?php include 'inc/sidebar.php' ?>


    <main id="main" class="main">
        <div class="card">
            <div class="card-body">
                <div class="card-title mt-2">
                    <h4 class="fw-bold text-secondary text-uppercase">List of Pending Interns</h4>
                </div>

                <section class="section dashboard">
                    <!-- Interns Table -->
                    <table class="table table-bordered table-striped table-select table-responsive text-capitalize"
                        name="pendingInternsTable" id="pendingInternsTable" style="width: 100%;">
                        <thead>
                            <tr>
                                <th class="text-center vertical-align">#</th>
                                <th class="text-center vertical-align">Name</th>
                                <th class="text-center vertical-align">PDS</th>
                                <th class="text-center vertical-align">Action</th>
                                <th class="text-center vertical-align">Status</th>
                            </tr>
                        </thead>
                        <tbody class="text-center text-uppercase">
                            <tr>

                            </tr>
                        </tbody>
                    </table>
                </section>
            </div>
        </div>
    </main>

    <!-- View Intern Details Modal -->
    <div class="modal fade" id="internDetailsModal" tabindex="-1" aria-labelledby="internDetailsLabel"
        aria-hidden="true">
        <div class="modal-dialog modal-xl">
            <!-- Extra-wide modal -->
            <div class="modal-content">
                <div class="modal-header bg-primary text-white text-uppercase">
                    <h5 class="modal-title fw-bold" id="internDetailsLabel"><i class="bi bi-person-check-fill"></i>
                        Intern Profile</h5>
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
                            </div>
                            <!-- Details Section (No Scroll) -->
                            <div class="col-md-8">
                                <div class="row">
                                    <div class="col-md-6">
                                        <div class="mb-3">
                                            <label class="form-label">First Name</label>
                                            <input type="text" class="form-control text-uppercase" id="intern-fname"
                                                readonly>
                                        </div>
                                        <div class="mb-3">
                                            <label class="form-label">Last Name</label>
                                            <input type="text" class="form-control text-uppercase" id="intern-lname"
                                                readonly>
                                        </div>
                                    </div>

                                    <div class="col-md-6">
                                        <div class="mb-3">
                                            <label class="form-label">Birthdate</label>
                                            <input type="text" class="form-control text-uppercase" id="intern-birthdate"
                                                readonly>
                                        </div>
                                        <div class="mb-3">
                                            <label class="form-label">Address</label>
                                            <input type="text" class="form-control text-uppercase" id="intern-address"
                                                readonly>
                                        </div>
                                    </div>

                                    <div class="col-md-4">
                                        <div class="mb-3">
                                            <label class="form-label">Middle Name</label>
                                            <input type="text" class="form-control text-uppercase" id="intern-mname"
                                                readonly>
                                        </div>
                                        <div class="mb-3">
                                            <label class="form-label">Sex</label>
                                            <input type="text" class="form-control text-uppercase" id="intern-sex"
                                                readonly>
                                        </div>
                                    </div>
                                    <div class="col-md-8">
                                        <div class="mb-3">
                                            <label class="form-label">School</label>
                                            <input type="text" class="form-control text-uppercase" id="intern-school"
                                                readonly>

                                        </div>
                                        <div class="mb-3">

                                            <label class="form-label">Course</label>
                                            <input type="text" class="form-control text-uppercase" id="intern-course"
                                                readonly>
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

    <?php
    require 'js_vendor.html';
    ?>

    <script src="LumaFramework/LumaFramework.js"></script>
    <script src="js/pending.js"></script>

    <!-- ======= Footer ======= -->
    <?php include 'inc/footer.php' ?>
    <!-- End Footer -->

    <a href="#" class="back-to-top d-flex align-items-center justify-content-center"><i
            class="bi bi-arrow-up-short"></i></a>
</body>

</html>