<template>
  <!--begin::Layout-->
  <div class="flex flex-col">
    <!--begin::Sidebar-->
    <div v-if="dataToShow" class="flex-column flex-lg-row-auto w-full mb-10">
      <!--begin::Card-->
      <div class="card mb-5 mb-xl-8 glass-card">
        <!--begin::Card body-->
        <div class="card-body pt-15">
          <!--begin::Summary-->
          <div class="d-flex flex-center flex-column mb-5">
            <!--begin::Avatar with floating effect-->
            <div class="symbol symbol-120px symbol-circle mb-7 floating-avatar">
              <div class="avatar-glow"></div>
              <img
                :src="'/media/temp.webp'"
                alt="image"
                class="rounded-full w-[120px] h-[120px] object-cover border-4 border-white shadow-xl"
              />
            </div>
            <!--end::Avatar-->

            <!--begin::Name with gradient text-->
            <a href="#" class="fs-3 text-gradient fw-bold mb-1">
              {{ dataToShow.first_name }} {{ dataToShow.last_name }}
            </a>

            <!--begin::Joined date-->
            <div class="text-sm text-gray-500 mt-1 flex items-center">
              <KTIcon icon-name="calendar" icon-class="fs-5 me-2" />
              Joined {{ format(dataToShow.joined_at, "dd-mm-yyyy") }}
            </div>
            <!--end::Joined date-->
          </div>
          <!--end::Summary-->

          <!--begin::Hair type card-->
          <div v-if="dataToShow.hair_type" class="hair-type-card mb-5">
            <div class="d-flex align-items-center p-4">
              <img
                :src="dataToShow.hair_type.image"
                alt="Hair type"
                class="hair-type-image me-4"
                @error="dataToShow.hair_type.image = '/media/temp.webp'"
              />
              <div>
                <div class="text-sm">{{ $t("hair_type") }}</div>
                <div class="text-sm font-bold text-capitalize">
                  {{ dataToShow.hair_type.name }}
                </div>
              </div>
            </div>
          </div>
          <!--end::Hair type card-->

          <!--begin::Details toggle-->
          <div class="d-flex flex-stack fs-4 py-3">
            <div
              class="fw-bold rotate collapsible details-toggle"
              role="button"
              @click="toggleDetails"
            >
              {{ $t("details") }}
              <span class="ms-2" :class="{ 'rotate-180': isDetailsOpen }">
                <KTIcon icon-name="down" icon-class="fs-3 transition-all" />
              </span>
            </div>
          </div>
          <!--end::Details toggle-->

          <!--begin::Details content-->
          <div v-if="isDetailsOpen" id="kt_comic_user_details">
            <div class="py-5 fs-6">
              <!--begin::Details grid-->
              <div class="details-grid">
                <div class="detail-item">
                  <div class="fw-bold">
                    {{ $t("account_id") }}
                  </div>
                  <div class="text-gray-800 font-mono">
                    ID-{{ dataToShow.id }}
                  </div>
                </div>

                <div class="detail-item">
                  <div class="fw-bold">{{ $t("phone") }}</div>
                  <div class="text-gray-800">
                    {{ dataToShow?.phone || $t("noData") }}
                  </div>
                </div>

                <div class="detail-item">
                  <div class="fw-bold">
                    {{ $t("last_hair_wash") }}
                  </div>
                  <div class="text-gray-800">
                    {{ dataToShow.routine?.last_wash || $t("noData") }}
                  </div>
                </div>
              </div>
              <!--end::Details grid-->

              <!--begin::Routine section-->
              <div v-if="dataToShow.routine" class="routine-section mt-6">
                <h5 class="section-title">{{ $t("hair_care_routine") }}</h5>

                <div class="routine-grid">
                  <div class="routine-item" v-if="dataToShow.routine.shampoo">
                    <img
                      :src="dataToShow.routine.shampoo.image"
                      alt="Hair type"
                      class="hair-type-image me-4"
                      @error="
                        dataToShow.routine.shampoo.image = '/media/temp.webp'
                      "
                    />
                    <div class="routine-details">
                      <div class="routine-type">{{ $t("shampoo") }}</div>
                      <div class="routine-name">
                        {{ dataToShow.routine.shampoo.name }}
                      </div>
                      <div class="routine-company">
                        {{ dataToShow.routine.shampoo.company.name }}
                      </div>
                    </div>
                  </div>

                  <div
                    class="routine-item"
                    v-if="dataToShow.routine.conditioner"
                  >
                    <img
                      :src="dataToShow.routine.conditioner.image"
                      alt="Hair type"
                      class="hair-type-image me-4"
                      @error="
                        dataToShow.routine.conditioner.image =
                          '/media/temp.webp'
                      "
                    />
                    <div class="routine-details">
                      <div class="routine-type">{{ $t("conditioner") }}</div>
                      <div class="routine-name">
                        {{ dataToShow.routine.conditioner.name }}
                      </div>
                      <div class="routine-company">
                        {{ dataToShow.routine.conditioner.company.name }}
                      </div>
                    </div>
                  </div>

                  <div
                    class="routine-item"
                    v-if="dataToShow.routine.moisturizer"
                  >
                    <img
                      :src="dataToShow.routine.moisturizer.image"
                      alt="Hair type"
                      class="hair-type-image me-4"
                      @error="
                        dataToShow.routine.moisturizer.image =
                          '/media/temp.webp'
                      "
                    />
                    <div class="routine-details">
                      <div class="routine-type">{{ $t("moisturizer") }}</div>
                      <div class="routine-name">
                        {{ dataToShow.routine.moisturizer.name }}
                      </div>
                      <div class="routine-company">
                        {{ dataToShow.routine.moisturizer.company.name }}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <!--end::Routine section-->
            </div>
          </div>
          <!--end::Details content-->
        </div>
        <!--end::Card body-->
      </div>
      <Followers />
    </div>
  </div>
</template>

<script setup>
import Followers from "@/components/cards/FollowersUsers.vue";
import { useI18n } from "vue-i18n";
import { format } from "date-fns";

// Reactive state for collapsible details
const isDetailsOpen = ref(true);

// Toggle details visibility
const toggleDetails = () => {
  isDetailsOpen.value = !isDetailsOpen.value;
};

import { useFetch } from "@vueuse/core";
import { useRoute } from "vue-router";
import { ref, watch } from "vue";
const route = useRoute();

const { locale } = useI18n();
const dataToShow = ref();

// Fetch customers
const fetching = async () => {
  try {
    const { data } = await useFetch(
      `${import.meta.env.VITE_APP_API_URL_MEGATRON}/users/${route.params.id}`,
      {
        method: "GET",
        headers: {
          "X-localization": locale.value,
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      },
    ).json();
    dataToShow.value = data?.value?.data || {};
  } catch (error) {
    console.error("Error fetching data:", error);
    dataToShow.value = null;
  }
};

fetching();

watch(locale, fetching);
</script>

<style scoped>
/* Glass card effect */
html[data-bs-theme="dark"] .glass-card {
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(10px);
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.18);
}
html[data-bs-theme="light"] .glass-card {
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(10px);
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.18);
}

/* Floating avatar animation */
.floating-avatar {
  position: relative;
  animation: float 6s ease-in-out infinite;
}

.avatar-glow {
  position: absolute;
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background: radial-gradient(
    circle,
    rgba(100, 150, 255, 0.4) 0%,
    transparent 70%
  );
  animation: pulse-glow 4s infinite;
}

@keyframes float {
  0% {
    transform: translateY(0px);
  }
  50% {
    transform: translateY(-10px);
  }
  100% {
    transform: translateY(0px);
  }
}

@keyframes pulse-glow {
  0% {
    opacity: 0.6;
    transform: scale(0.95);
  }
  50% {
    opacity: 1;
    transform: scale(1.05);
  }
  100% {
    opacity: 0.6;
    transform: scale(0.95);
  }
}

/* Gradient text */
.text-gradient {
  background: linear-gradient(135deg, #6e8efb, #a777e3);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

/* Hair type card */
html[data-bs-theme="light"] .hair-type-card {
  background: linear-gradient(135deg, #f5f7fa 0%, #e4e8f0 100%);
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
}
html[data-bs-theme="dark"] .hair-type-card {
  background: linear-gradient(
    90deg,
    rgba(42, 123, 155, 1) 34%,
    rgba(87, 89, 199, 1) 72%,
    rgba(83, 237, 219, 1) 99%
  );
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
}

.hair-type-image {
  width: 48px;
  height: 48px;
  object-fit: contain;
  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.1));
  border-radius: 0.5rem;
}

/* Details toggle */
html[data-bs-theme="dark"] .details-toggle {
  color: white;
  transition: all 0.3s ease;
  padding: 8px 12px;
  border-radius: 8px;
}
html[data-bs-theme="light"] .details-toggle {
  color: #4b5563;
  transition: all 0.3s ease;
  padding: 8px 12px;
  border-radius: 8px;
}

.details-toggle:hover {
  background: rgba(159, 122, 234, 0.1);
  color: #8b5cf6;
}

/* Details grid */
.details-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 16px;
}

html[data-bs-theme="dark"] .detail-item {
  background: #4b5563;
  padding: 12px 16px;
  border-radius: 10px;
  border-left: 3px solid #8b5cf6;
}
html[data-bs-theme="light"] .detail-item {
  background: rgba(249, 250, 251, 0.7);
  padding: 12px 16px;
  border-radius: 10px;
  border-left: 3px solid #8b5cf6;
}

/* Routine section */
html[data-bs-theme="dark"] .section-title {
  position: relative;
  padding-bottom: 8px;
  margin-bottom: 16px;
  color: white;
}
html[data-bs-theme="light"] .section-title {
  position: relative;
  padding-bottom: 8px;
  margin-bottom: 16px;
  color: #4b5563;
}

.section-title::after {
  content: "";
  position: absolute;
  bottom: 0;
  left: 0;
  width: 50px;
  height: 3px;
  background: linear-gradient(90deg, #8b5cf6, #ec4899);
  border-radius: 3px;
}

.routine-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 16px;
}

html[data-bs-theme="dark"] .routine-item {
  display: flex;
  align-items: center;
  padding: 12px;
  background: #444;
  border-radius: 12px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
  transition:
    transform 0.3s ease,
    box-shadow 0.3s ease;
}
html[data-bs-theme="light"] .routine-item {
  display: flex;
  align-items: center;
  padding: 12px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
  transition:
    transform 0.3s ease,
    box-shadow 0.3s ease;
}

.routine-item:hover {
  transform: translateY(-3px);
  box-shadow: 0 6px 12px rgba(0, 0, 0, 0.1);
}

.routine-icon {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 12px;
  color: white;
}

.routine-icon.shampoo {
  background: linear-gradient(135deg, #3b82f6, #6366f1);
}

.routine-icon.conditioner {
  background: linear-gradient(135deg, #10b981, #14b8a6);
}

.routine-icon.moisturizer {
  background: linear-gradient(135deg, #f59e0b, #f97316);
}

html[data-bs-theme="dark"] .routine-type {
  font-size: 0.75rem;
  color: rgb(255, 255, 255, 0.4);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}
html[data-bs-theme="light"] .routine-type {
  font-size: 0.75rem;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

html[data-bs-theme="dark"] .routine-name {
  font-weight: 600;
}
html[data-bs-theme="light"] .routine-name {
  font-weight: 600;
  color: #1f2937;
}

.routine-company {
  font-size: 0.75rem;
  color: #9ca3af;
}

/* Responsive adjustments */
@media (max-width: 768px) {
  .details-grid {
    grid-template-columns: 1fr;
  }

  .routine-grid {
    grid-template-columns: 1fr;
  }
}
</style>
