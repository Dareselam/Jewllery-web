$(function () {
  $("#loginForm").on("submit", function (e) {
    e.preventDefault();

    const email = $("#email").val().trim();
    const password = $("#password").val();

    // simple "student-level" validation
    if (!email || !password) {
      showMsg("Please fill in email and password.");
      return;
    }

    // MOCK role logic (temporary)
    const role = email.toLowerCase().includes("admin") ? "admin" : "user";

    // Redirect based on role
    if (role === "admin") {
      window.location.href = "admin.html";
    } else {
      window.location.href = "index.html";
    }
  });
});

function showMsg(text) {
  $("#loginMsg").text(text).show();
}
$(function () {
  // REGISTER handler (runs only if registerForm exists on the page)
  $("#registerForm").on("submit", function (e) {
    e.preventDefault();

    const name = $("#name").val().trim();
    const email = $("#regEmail").val().trim();
    const pass = $("#regPassword").val();
    const confirm = $("#confirmPassword").val();

    if (!name || !email || !pass || !confirm) {
      showRegisterMsg("Please fill in all fields.");
      return;
    }

    if (pass.length < 6) {
      showRegisterMsg("Password must be at least 6 characters.");
      return;
    }

    if (pass !== confirm) {
      showRegisterMsg("Passwords do not match.");
      return;
    }

    // MOCK success (later we replace with $.post('/api/register.php', ...))
    showRegisterMsg("✅ Registered (mock). You can now login.", true);

    // Optional: redirect to login after 1 second
    setTimeout(() => {
      window.location.href = "login.html";
    }, 1000);
  });
});

function showRegisterMsg(text, success = false) {
  const $msg = $("#registerMsg");
  $msg.text(text).show();
  $msg.css("color", success ? "green" : "#b00020");
}
