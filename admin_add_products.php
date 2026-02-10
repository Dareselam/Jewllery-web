<?php
// 1. Include your database connection
require_once 'db_connect.php';

$message = "";

// 2. Handle Form Submission
if ($_SERVER["REQUEST_METHOD"] == "POST") {
    $cat_id = $_POST['category_id'];
    $name = trim($_POST['chain_name']);
    $price = $_POST['base_price'];

    if (!empty($name) && !empty($cat_id)) {
        try {
            // Use Prepared Statements to prevent SQL Injection
            $sql = "INSERT INTO chain_types (category_id, name, base_price) VALUES (?, ?, ?)";
            $stmt = $pdo->prepare($sql);
            $stmt->execute([$cat_id, $name, $price]);
            
            $message = "<p style='color: green;'>Success: Chain type added!</p>";
        } catch (Exception $e) {
            $message = "<p style='color: red;'>Error: " . $e->getMessage() . "</p>";
        }
    } else {
        $message = "<p style='color: orange;'>Please fill in all fields.</p>";
    }
}

// 3. Fetch Categories for the Dropdown
$cat_query = $pdo->query("SELECT id, name FROM categories");
$categories = $cat_query->fetchAll();
?>

<!DOCTYPE html>
<html>
<head>
    <title>Admin - Add Chain Type</title>
    <style>
        body { font-family: sans-serif; margin: 40px; line-height: 1.6; }
        .form-group { margin-bottom: 15px; }
        label { display: block; font-weight: bold; }
        input, select { padding: 8px; width: 300px; }
        button { padding: 10px 15px; background: #333; color: #fff; border: none; cursor: pointer; }
    </style>
</head>
<body>

    <h2>Add New Chain Type</h2>
    <?php echo $message; ?>

    <form method="POST" action="">
        <div class="form-group">
            <label>Category:</label>
            <select name="category_id" required>
                <option value="">-- Select Jewelry Type --</option>
                <?php foreach ($categories as $cat): ?>
                    <option value="<?= $cat['id'] ?>"><?= $cat['name'] ?></option>
                <?php endforeach; ?>
            </select>
        </div>

        <div class="form-group">
            <label>Chain Name:</label>
            <input type="text" name="chain_name" placeholder="e.g. 18K Gold Link" required>
        </div>

        <div class="form-group">
            <label>Base Price ($):</label>
            <input type="number" step="0.01" name="base_price" required>
        </div>

        <button type="submit">Add Chain</button>
    </form>

</body>
</html>