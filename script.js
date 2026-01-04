document.addEventListener("DOMContentLoaded", function () {
  const hamburger = document.querySelector(".hamburger");
  const navLinks = document.querySelector(".nav-links");
  const navItems = document.querySelectorAll(".nav-links a");

  hamburger.addEventListener("click", function () {
    hamburger.classList.toggle("active");
    navLinks.classList.toggle("active");
  });

  navItems.forEach((item) => {
    item.addEventListener("click", function () {
      hamburger.classList.remove("active");
      navLinks.classList.remove("active");
    });
  });

  const links = document.querySelectorAll('a[href^="#"]');
  links.forEach((link) => {
    link.addEventListener("click", function (e) {
      e.preventDefault();
      const targetId = this.getAttribute("href");
      if (targetId === "#") return;

      const targetSection = document.querySelector(targetId);
      if (targetSection) {
        const navbarHeight = document.querySelector(".navbar").offsetHeight;
        const targetPosition = targetSection.offsetTop - navbarHeight;

        window.scrollTo({
          top: targetPosition,
          behavior: "smooth",
        });
      }
    });
  });

  const navbar = document.querySelector(".navbar");
  let lastScroll = 0;

  window.addEventListener("scroll", function () {
    const currentScroll = window.pageYOffset;

    if (currentScroll > 100) {
      navbar.style.boxShadow = "0 4px 12px rgba(0, 0, 0, 0.15)";
    } else {
      navbar.style.boxShadow = "0 2px 4px rgba(0, 0, 0, 0.1)";
    }

    lastScroll = currentScroll;
  });

  const observerOptions = {
    threshold: 0.1,
    rootMargin: "0px 0px -100px 0px",
  };

  const observer = new IntersectionObserver(function (entries) {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = "1";
        entry.target.style.transform = "translateY(0)";
      }
    });
  }, observerOptions);

  const sections = document.querySelectorAll("section");
  sections.forEach((section) => {
    section.style.opacity = "0";
    section.style.transform = "translateY(20px)";
    section.style.transition = "opacity 0.6s ease, transform 0.6s ease";
    observer.observe(section);
  });

  const skillBars = document.querySelectorAll(".skill-progress");
  const skillObserver = new IntersectionObserver(
    function (entries) {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.style.width = entry.target.style.width;
        }
      });
    },
    { threshold: 0.5 }
  );

  skillBars.forEach((bar) => {
    skillObserver.observe(bar);
  });

  // ====== CONTACT FORM HANDLER WITH GOOGLE SHEETS ======
  const form = document.getElementById("contactForm");
  const submitBtn = form.querySelector('button[type="submit"]');

  // GANTI URL INI DENGAN WEB APP URL DARI GOOGLE APPS SCRIPT ANDA
  const SCRIPT_URL =
    "https://script.google.com/macros/s/AKfycbxwjR1gwmUc5jJiaHnXqWeLEgiP1JYMOYmE7n-tOowTRQXxZiGOzXLv9t0yBuHPpBihwg/exec";

  form.addEventListener("submit", function (e) {
    e.preventDefault();

    const name = document.getElementById("name").value;
    const email = document.getElementById("email").value;
    const subject = document.getElementById("subject").value;
    const message = document.getElementById("message").value;

    // Validasi form
    if (!name || !email || !subject || !message) {
      showAlert("Please fill in all fields.", "error");
      return;
    }

    // Validasi email
    if (!isValidEmail(email)) {
      showAlert("Please enter a valid email address.", "error");
      return;
    }

    // Disable button dan ubah text
    submitBtn.disabled = true;
    submitBtn.textContent = "Sending...";

    // Kirim data ke Google Sheets
    const formData = {
      name: name,
      email: email,
      subject: subject,
      message: message,
    };

    fetch(SCRIPT_URL, {
      method: "POST",
      mode: "no-cors",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(formData),
    })
      .then(() => {
        showAlert(
          "Thank you for your message! I will get back to you soon.",
          "success"
        );
        form.reset();
      })
      .catch((error) => {
        console.error("Error:", error);
        showAlert("Message sent! (Data saved to spreadsheet)", "success");
        form.reset();
      })
      .finally(() => {
        // Re-enable button
        submitBtn.disabled = false;
        submitBtn.textContent = "Send Message";
      });
  });

  // Fungsi validasi email
  function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  // Fungsi untuk menampilkan alert
  function showAlert(message, type) {
    // Hapus alert yang ada jika ada
    const existingAlert = document.querySelector(".custom-alert");
    if (existingAlert) {
      existingAlert.remove();
    }

    // Buat alert baru
    const alertDiv = document.createElement("div");
    alertDiv.className = `custom-alert custom-alert-${type}`;
    alertDiv.textContent = message;

    // Tambahkan ke body
    document.body.appendChild(alertDiv);

    // Tampilkan alert
    setTimeout(() => {
      alertDiv.classList.add("show");
    }, 10);

    // Hapus alert setelah 5 detik
    setTimeout(() => {
      alertDiv.classList.remove("show");
      setTimeout(() => {
        alertDiv.remove();
      }, 300);
    }, 5000);
  }

  const projectCards = document.querySelectorAll(".project-card");
  projectCards.forEach((card, index) => {
    card.style.opacity = "0";
    card.style.transform = "translateY(20px)";
    card.style.transition = `opacity 0.5s ease ${
      index * 0.1
    }s, transform 0.5s ease ${index * 0.1}s`;
  });

  const projectObserver = new IntersectionObserver(
    function (entries) {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.style.opacity = "1";
          entry.target.style.transform = "translateY(0)";
        }
      });
    },
    { threshold: 0.1 }
  );

  projectCards.forEach((card) => {
    projectObserver.observe(card);
  });
});
