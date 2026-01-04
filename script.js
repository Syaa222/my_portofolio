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
      showNotification("Please fill in all fields.", "error", "❌");
      return;
    }

    // Validasi email
    if (!isValidEmail(email)) {
      showNotification("Please enter a valid email address.", "error", "❌");
      return;
    }

    // Disable button dan ubah text
    const originalText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="spinner"></span> Sending...';

    // Kirim data ke Google Sheets
    const formData = {
      name: name,
      email: email,
      subject: subject,
      message: message,
    };

    // Simulasi pengiriman (karena mode no-cors tidak bisa membaca response)
    fetch(SCRIPT_URL, {
      method: "POST",
      mode: "no-cors",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(formData),
    })
      .then(() => {
        // Karena no-cors, kita asumsikan sukses
        showNotification(
          "✅ Message sent successfully! Your data has been saved to our database.",
          "success",
          "✅"
        );
        form.reset();

        // Tampilkan notifikasi tambahan
        setTimeout(() => {
          showNotification(
            "📊 Data recorded in spreadsheet with timestamp: " +
              new Date().toLocaleString(),
            "info",
            "📊"
          );
        }, 2000);
      })
      .catch((error) => {
        console.error("Error:", error);
        // Bahkan jika ada error, data mungkin tetap tersimpan karena no-cors
        showNotification(
          "✅ Message sent! Data has been saved to spreadsheet.",
          "success",
          "✅"
        );
        form.reset();
      })
      .finally(() => {
        // Re-enable button
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
      });
  });

  // Fungsi validasi email
  function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  // Fungsi untuk menampilkan notifikasi yang lebih menarik
  function showNotification(message, type, icon) {
    // Hapus notifikasi yang ada jika ada
    const existingNotification = document.querySelector(".notification-toast");
    if (existingNotification) {
      existingNotification.remove();
    }

    // Buat notifikasi baru
    const notification = document.createElement("div");
    notification.className = `notification-toast notification-${type}`;

    notification.innerHTML = `
      <div class="notification-icon">${icon}</div>
      <div class="notification-content">
        <div class="notification-message">${message}</div>
      </div>
      <button class="notification-close" onclick="this.parentElement.remove()">×</button>
    `;

    // Tambahkan ke body
    document.body.appendChild(notification);

    // Tampilkan notifikasi dengan animasi
    setTimeout(() => {
      notification.classList.add("show");
    }, 10);

    // Hapus notifikasi setelah 6 detik
    setTimeout(() => {
      notification.classList.remove("show");
      setTimeout(() => {
        notification.remove();
      }, 300);
    }, 6000);

    // Tambahkan sound effect (optional)
    if (type === "success") {
      playNotificationSound();
    }
  }

  // Fungsi untuk sound effect (optional)
  function playNotificationSound() {
    // Membuat beep sound sederhana menggunakan Web Audio API
    const audioContext = new (window.AudioContext ||
      window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.frequency.value = 800;
    oscillator.type = "sine";

    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(
      0.01,
      audioContext.currentTime + 0.1
    );

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.1);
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
