<?php
// Start the session
session_start();
$_SESSION = array();
unset($_SESSION['id']);
unset($_SESSION['username']); 
unset($_SESSION['role']);
unset($_SESSION['name']);
unset($_SESSION['type']);


header("Location: ../../login");

session_unset();

// Destroy the session
session_destroy();

exit;
?>