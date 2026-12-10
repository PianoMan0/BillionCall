<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

$users_file = __DIR__ . '/users.json';

// Helper to load users
function load_users($users_file) {
    if (!file_exists($users_file)) return [];
    $fp = fopen($users_file, 'r');
    if (!$fp) return [];
    $data = '';
    if (flock($fp, LOCK_SH)) {
        $data = stream_get_contents($fp);
        flock($fp, LOCK_UN);
    }
    fclose($fp);
    $users = json_decode($data, true);
    if (!is_array($users)) $users = [];
    return $users;
}

// Helper to save users
function save_users($users_file, $users) {
    $fp = fopen($users_file, 'c+');
    if (!$fp) return false;
    $saved = false;
    if (flock($fp, LOCK_EX)) {
        ftruncate($fp, 0);
        rewind($fp);
        $saved = fwrite($fp, json_encode($users, JSON_PRETTY_PRINT)) !== false;
        fflush($fp);
        flock($fp, LOCK_UN);
    }
    fclose($fp);
    return $saved;
}

// Sanitize username
function clean($str) {
    return preg_replace('/[^a-zA-Z0-9_\-]/', '', $str);
}

$action = $_POST['action'] ?? '';
$rawUsername = trim((string)($_POST['username'] ?? ''));
$username = clean($rawUsername);
$password = (string)($_POST['password'] ?? '');

if ($rawUsername !== $username) {
    echo json_encode(['success'=>false, 'error'=>'Username may contain only letters, numbers, underscores, or hyphens']);
    exit;
}

if ($action === 'signup') {
    if (strlen($username) < 3 || strlen($username) > 32) {
        echo json_encode(['success'=>false, 'error'=>'Username must be 3 to 32 characters']);
        exit;
    }
    if (!$password) {
        echo json_encode(['success'=>false, 'error'=>'Username and password required']);
        exit;
    }
    $users = load_users($users_file);
    if (isset($users[$username])) {
        echo json_encode(['success'=>false, 'error'=>'Username already exists']);
        exit;
    }
    if (strlen($password) < 6) {
        echo json_encode(['success'=>false, 'error'=>'Password must be at least 6 characters']);
        exit;
    }
    $users[$username] = password_hash($password, PASSWORD_DEFAULT);
    if (!save_users($users_file, $users)) {
        echo json_encode(['success'=>false, 'error'=>'Unable to save account']);
        exit;
    }
    echo json_encode(['success'=>true, 'username'=>$username]);
    exit;
}

if ($action === 'login') {
    if (!$username || !$password) {
        echo json_encode(['success'=>false, 'error'=>'Username and password required']);
        exit;
    }
    $users = load_users($users_file);
    if (!isset($users[$username])) {
        echo json_encode(['success'=>false, 'error'=>'Invalid username or password']);
        exit;
    }
    if (!password_verify($password, $users[$username])) {
        echo json_encode(['success'=>false, 'error'=>'Invalid username or password']);
        exit;
    }
    echo json_encode(['success'=>true, 'username'=>$username]);
    exit;
}

echo json_encode(['success'=>false, 'error'=>'Invalid action']);