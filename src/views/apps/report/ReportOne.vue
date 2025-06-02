<template>
  <div class="feedback-container rounded-lg" :data-bs-theme="currentTheme">
    <!--begin::Layout-->
    <div class="main-layout">
      <!--begin::Header-->
      <div v-if="dataToShow" class="header-section rounded-lg">
        <div class="header-content rounded-lg">
          <h1 class="main-title">
            <i class="fas fa-comment-dots title-icon"></i>
            {{ $t("feedback_details") || "Feedback Details" }}
          </h1>
          <div class="feedback-id">
            <span class="id-label">ID:</span>
            <span class="id-value">#{{ dataToShow.id }}</span>
          </div>
        </div>
      </div>

      <!--begin::Content Grid-->
      <div v-if="dataToShow" class="content-grid">
        <!-- User Info Card -->
        <div class="info-card user-card rounded-lg">
          <div class="card-header">
            <div class="card-icon user-icon">
              <i class="fas fa-user"></i>
            </div>
            <h3 class="card-title">
              {{ $t("user_information") || "User Information" }}
            </h3>
          </div>
          <div class="card-content">
            <div class="user-details">
              <div class="user-name">
                {{ dataToShow.user.first_name }} {{ dataToShow.user.last_name }}
              </div>
              <div class="user-meta">
                <div class="meta-item">
                  <i class="fas fa-phone"></i>
                  <span>{{ dataToShow.user.phone }}</span>
                </div>
                <div class="meta-item">
                  <i class="fas fa-calendar-alt"></i>
                  <span>{{ formatDate(dataToShow.user.created_at) }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Feedback Type Card -->
        <div
          class="info-card type-card rounded-lg"
          :class="getTypeClass(dataToShow.type)"
        >
          <div class="card-header">
            <div class="card-icon type-icon">
              <i :class="getTypeIcon(dataToShow.type)"></i>
            </div>
            <h3 class="card-title">
              {{ $t("feedback_type") || "Feedback Type" }}
            </h3>
          </div>
          <div class="card-content">
            <div class="type-badge" :class="getTypeBadgeClass(dataToShow.type)">
              {{ getTypeLabel(dataToShow.type) }}
            </div>
          </div>
        </div>

        <!-- Comment Card -->
        <div class="info-card rounded-lg comment-card">
          <div class="card-header">
            <div class="card-icon comment-icon">
              <i class="fas fa-quote-left"></i>
            </div>
            <h3 class="card-title">{{ $t("comment") || "Comment" }}</h3>
          </div>
          <div class="card-content">
            <div class="comment-text">"{{ dataToShow.comment }}"</div>
          </div>
        </div>

        <!-- Timestamp Card -->
        <div class="info-card rounded-lg time-card">
          <div class="card-header">
            <div class="card-icon time-icon">
              <i class="fas fa-clock"></i>
            </div>
            <h3 class="card-title">
              {{ $t("submitted_at") || "Submitted At" }}
            </h3>
          </div>
          <div class="card-content">
            <div class="timestamp">
              <div class="date-time">
                {{ formatDateTime(dataToShow.created_at) }}
              </div>
              <div class="relative-time">
                {{ getRelativeTime(dataToShow.created_at) }}
              </div>
            </div>
          </div>
        </div>
      </div>

      <!--begin::Loading State-->
      <div v-else class="loading-container">
        <div class="modern-loader">
          <div class="loader-circle"></div>
          <div class="loader-text">{{ $t("loading") || "Loading..." }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useI18n } from "vue-i18n";
import Swal from "sweetalert2";
import { useRoute, useRouter } from "vue-router";

const router = useRouter();
const route = useRoute();
const { locale } = useI18n();

// Theme management
const currentTheme = ref(localStorage.getItem("kt_theme_mode_menu") || "dark");

// Data
const dataToShow = ref(null);

// Fetch data from API
const fetchData = async () => {
  try {
    // Simulate API call - replace with your actual API endpoint
    const mockData = {
      status: true,
      message: "show one feedback",
      data: {
        id: 5,
        user: {
          id: 1,
          first_name: "mohamed",
          last_name: "abdelmaksoud",
          phone: "01211388543",
          phone_verified_at: null,
          fcm_token: null,
          created_at: "2025-06-01T09:47:29.000000Z",
          updated_at: "2025-06-01T18:28:23.000000Z",
        },
        type: "no",
        comment: "no no no no",
        created_at: "2025-06-02 07:53:26",
      },
    };

    // Simulate loading delay
    setTimeout(() => {
      if (mockData.status && mockData.data) {
        dataToShow.value = mockData.data;
      }
    }, 1500);

    // Uncomment for actual API call
    const response = await fetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/feedbacks/${route.params.id}`,
      {
        headers: {
          "X-localization": locale.value,
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      },
    );

    if (!response.ok) {
      throw new Error("Failed to fetch data");
    }

    const result = await response.json();
    if (result.status && result.data) {
      dataToShow.value = result.data;
    }
  } catch (error) {
    console.error("Error fetching data:", error);
    Swal.fire({
      icon: "error",
      title: "Error",
      text: "Failed to load feedback data",
    });
  }
};

// Utility functions
const getTypeClass = (type) => {
  const typeMap = {
    yes: "positive-type",
    no: "negative-type",
    maybe: "neutral-type",
  };
  return typeMap[type] || "default-type";
};

const getTypeIcon = (type) => {
  const iconMap = {
    yes: "fas fa-thumbs-up",
    no: "fas fa-thumbs-down",
    maybe: "fas fa-question-circle",
  };
  return iconMap[type] || "fas fa-info-circle";
};

const getTypeBadgeClass = (type) => {
  const classMap = {
    yes: "badge-success",
    no: "badge-danger",
    maybe: "badge-warning",
  };
  return classMap[type] || "badge-info";
};

const getTypeLabel = (type) => {
  const labelMap = {
    yes: "Positive",
    no: "Negative",
    maybe: "Neutral",
  };
  return labelMap[type] || type;
};

const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString();
};

const formatDateTime = (dateString) => {
  return new Date(dateString).toLocaleString();
};

const getRelativeTime = (dateString) => {
  const now = new Date();
  const date = new Date(dateString);
  const diff = now - date;
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));

  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;
  return `${Math.floor(days / 7)} weeks ago`;
};

// Action handlers
const handleAccept = () => {
  Swal.fire({
    title: "Accept Feedback?",
    text: "This action will mark the feedback as accepted.",
    icon: "question",
    showCancelButton: true,
    confirmButtonColor: "#4caf50",
    cancelButtonColor: "#6c757d",
    confirmButtonText: "Yes, accept it!",
  }).then((result) => {
    if (result.isConfirmed) {
      Swal.fire("Accepted!", "The feedback has been accepted.", "success");
    }
  });
};

const handleReject = () => {
  Swal.fire({
    title: "Reject Feedback?",
    text: "This action will mark the feedback as rejected.",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#f44336",
    cancelButtonColor: "#6c757d",
    confirmButtonText: "Yes, reject it!",
  }).then((result) => {
    if (result.isConfirmed) {
      Swal.fire("Rejected!", "The feedback has been rejected.", "success");
    }
  });
};

const handleArchive = () => {
  Swal.fire({
    title: "Archive Feedback?",
    text: "This will move the feedback to archive.",
    icon: "info",
    showCancelButton: true,
    confirmButtonColor: "#2196f3",
    cancelButtonColor: "#6c757d",
    confirmButtonText: "Yes, archive it!",
  }).then((result) => {
    if (result.isConfirmed) {
      Swal.fire("Archived!", "The feedback has been archived.", "success");
    }
  });
};

// Initialize
onMounted(() => {
  document.documentElement.setAttribute("data-bs-theme", currentTheme.value);
  fetchData();
});
</script>

<style scoped>
/* CSS Variables for theming */
:root {
  --primary-color: #2196f3;
  --success-color: #4caf50;
  --danger-color: #f44336;
  --warning-color: #ff9800;
  --info-color: #00bcd4;
  --light-bg: #ffffff;
  --dark-bg: #1a1a1a;
  --light-surface: #f8f9fa;
  --dark-surface: #2d2d2d;
  --light-text: #212529;
  --dark-text: #ffffff;
  --light-text-muted: #6c757d;
  --dark-text-muted: #adb5bd;
  --shadow-light: 0 4px 6px rgba(0, 0, 0, 0.1);
  --shadow-dark: 0 4px 6px rgba(255, 255, 255, 0.1);
  --border-radius: 16px;
  --transition: all 0.3s ease;
}

/* Theme-specific styles */
.feedback-container[data-bs-theme="light"] {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: var(--light-text);
}

.feedback-container[data-bs-theme="dark"] {
  background: linear-gradient(135deg, #232526 0%, #414345 100%);
  color: var(--dark-text);
}

.feedback-container {
  min-height: 100vh;
  padding: 2rem;
  position: relative;
  font-family:
    "Inter",
    -apple-system,
    BlinkMacSystemFont,
    sans-serif;
}

/* Theme Toggle */
.theme-toggle-wrapper {
  position: fixed;
  top: 2rem;
  right: 2rem;
  z-index: 1000;
}

.theme-toggle-btn {
  background: rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  width: 50px;
  height: 50px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: var(--transition);
  color: white;
}

.theme-toggle-btn:hover {
  background: rgba(255, 255, 255, 0.3);
  transform: scale(1.1);
}

/* Main Layout */
.main-layout {
  max-width: 1200px;
  margin: 0 auto;
  padding-top: 2rem;
}

/* Header */
.header-section {
  text-align: center;
  margin-bottom: 3rem;
}

.header-content {
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  padding: 2rem;
  display: inline-block;
}

.main-title {
  font-size: 2.5rem;
  font-weight: 700;
  margin: 0 0 1rem 0;
  color: white;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
}

.title-icon {
  margin-right: 1rem;
  color: #ffd700;
}

.feedback-id {
  font-size: 1.2rem;
  color: rgba(255, 255, 255, 0.9);
}

.id-label {
  opacity: 0.7;
  margin-right: 0.5rem;
}

.id-value {
  font-weight: 600;
  color: #ffd700;
}

/* Content Grid */
.content-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 2rem;
  margin-bottom: 3rem;
}

/* Info Cards */
.info-card {
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.2);

  padding: 2rem;
  transition: var(--transition);
  position: relative;
  overflow: hidden;
}

.info-card::before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, #667eea, #764ba2);
  border-radius: var(--border-radius) var(--border-radius) 0 0;
}

.info-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
}

.feedback-container[data-bs-theme="dark"] .info-card {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

/* Card Headers */
.card-header {
  display: flex;
  align-items: center;
  margin-bottom: 1.5rem;
}

.card-icon {
  width: 50px;
  height: 50px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 1rem;
  font-size: 1.5rem;
}

.user-icon {
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: white;
}

.type-icon {
  background: linear-gradient(135deg, #f093fb, #f5576c);
  color: white;
}

.comment-icon {
  background: linear-gradient(135deg, #4facfe, #00f2fe);
  color: white;
}

.time-icon {
  background: linear-gradient(135deg, #a8edea, #fed6e3);
  color: #333;
}

.card-title {
  font-size: 1.2rem;
  font-weight: 600;
  margin: 0;
  color: white;
}

/* Card Content */
.user-details {
  text-align: left;
}

.user-name {
  font-size: 1.5rem;
  font-weight: 700;
  color: white;
  margin-bottom: 1rem;
}

.user-meta {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.meta-item {
  display: flex;
  align-items: center;
  color: rgba(255, 255, 255, 0.8);
  font-size: 0.9rem;
}

.meta-item i {
  margin-right: 0.5rem;
  width: 16px;
}

/* Type Badges */
.type-badge {
  display: inline-block;
  padding: 0.5rem 1rem;
  border-radius: 25px;
  font-weight: 600;
  font-size: 1rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.badge-success {
  background: linear-gradient(135deg, #4caf50, #81c784);
  color: white;
}

.badge-danger {
  background: linear-gradient(135deg, #f44336, #e57373);
  color: white;
}

.badge-warning {
  background: linear-gradient(135deg, #ff9800, #ffb74d);
  color: white;
}

/* Comment */
.comment-text {
  font-size: 1.1rem;
  line-height: 1.6;
  font-style: italic;
  color: white;
  background: rgba(255, 255, 255, 0.1);
  padding: 1rem;
  border-radius: 12px;
  border-left: 4px solid #4facfe;
}

/* Timestamp */
.timestamp {
  text-align: center;
}

.date-time {
  font-size: 1.2rem;
  font-weight: 600;
  color: white;
  margin-bottom: 0.5rem;
}

.relative-time {
  font-size: 0.9rem;
  color: rgba(255, 255, 255, 0.7);
}

/* Actions */
.actions-section {
  display: flex;
  justify-content: center;
  gap: 1rem;
  flex-wrap: wrap;
}

.action-btn {
  padding: 1rem 2rem;
  border: none;
  border-radius: 12px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: var(--transition);
  display: flex;
  align-items: center;
  gap: 0.5rem;
  min-width: 140px;
  justify-content: center;
  position: relative;
  overflow: hidden;
}

.action-btn::before {
  content: "";
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(
    90deg,
    transparent,
    rgba(255, 255, 255, 0.2),
    transparent
  );
  transition: left 0.5s ease;
}

.action-btn:hover::before {
  left: 100%;
}

.btn-accept {
  background: linear-gradient(135deg, #4caf50, #81c784);
  color: white;
  box-shadow: 0 4px 15px rgba(76, 175, 80, 0.3);
}

.btn-accept:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(76, 175, 80, 0.4);
}

.btn-reject {
  background: linear-gradient(135deg, #f44336, #e57373);
  color: white;
  box-shadow: 0 4px 15px rgba(244, 67, 54, 0.3);
}

.btn-reject:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(244, 67, 54, 0.4);
}

.btn-archive {
  background: linear-gradient(135deg, #2196f3, #64b5f6);
  color: white;
  box-shadow: 0 4px 15px rgba(33, 150, 243, 0.3);
}

.btn-archive:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(33, 150, 243, 0.4);
}

/* Loading */
.loading-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 400px;
}

.modern-loader {
  text-align: center;
}

.loader-circle {
  width: 60px;
  height: 60px;
  border: 4px solid rgba(255, 255, 255, 0.3);
  border-top: 4px solid white;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 1rem;
}

.loader-text {
  color: white;
  font-size: 1.1rem;
  font-weight: 500;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}

/* Responsive */
@media (max-width: 768px) {
  .feedback-container {
    padding: 1rem;
  }

  .main-title {
    font-size: 2rem;
  }

  .content-grid {
    grid-template-columns: 1fr;
    gap: 1rem;
  }

  .actions-section {
    flex-direction: column;
    align-items: center;
  }

  .action-btn {
    width: 100%;
    max-width: 200px;
  }

  .theme-toggle-wrapper {
    top: 1rem;
    right: 1rem;
  }
}

/* Animations */
@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.info-card {
  animation: fadeInUp 0.6s ease forwards;
}

.info-card:nth-child(1) {
  animation-delay: 0.1s;
}
.info-card:nth-child(2) {
  animation-delay: 0.2s;
}
.info-card:nth-child(3) {
  animation-delay: 0.3s;
}
.info-card:nth-child(4) {
  animation-delay: 0.4s;
}
</style>
