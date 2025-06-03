<template>
  <div ref="editorContainer" class="editor-container">
    <div ref="editorEl" :key="editorKey"></div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch, computed, nextTick, onUnmounted } from "vue";
import Quill from "quill";
import "quill/dist/quill.core.css";
import "quill/dist/quill.snow.css";
import { useI18n } from "vue-i18n";

const { locale } = useI18n();

const props = defineProps({
  modelValue: {
    type: String,
    default: "",
  },
});

const emit = defineEmits(["update:modelValue"]);

const editorEl = ref(null);
const quillInstance = ref(null);
const editorKey = ref(0); // Add key to force re-render
const isInitialized = ref(false);

const textDirection = computed(() => (locale.value === "ar" ? "rtl" : "ltr"));
const placeholder = computed(() =>
  locale.value === "ar" ? "اكتب هنا..." : "Write here...",
);

const initializeQuill = async () => {
  await nextTick(); // Wait for DOM to be ready

  if (!editorEl.value || quillInstance.value) return;

  try {
    quillInstance.value = new Quill(editorEl.value, {
      modules: {
        toolbar: [
          [{ header: [1, 2, 3, 4, false] }],
          [
            "bold",
            "italic",
            "underline",
            "link",
            "image",
            "video",
            "blockquote",
            "code-block",
            { align: [] },
            { color: [] },
            { background: [] },
            { list: "ordered" },
            { list: "bullet" },
            { direction: textDirection.value },
          ],
        ],
      },
      theme: "snow",
      placeholder: placeholder.value,
    });

    quillInstance.value.on("text-change", () => {
      let html = quillInstance.value.root.innerHTML;
      if (html === "<p><br></p>") return;
      else {
        emit("update:modelValue", html);
        console.log(html);
      }
    });

    // Initial content sync
    if (props.modelValue) {
      quillInstance.value.root.innerHTML = props.modelValue;
    }

    isInitialized.value = true;
  } catch (error) {
    console.error("Quill initialization error:", error);
    // Retry initialization if failed
    setTimeout(initializeQuill, 100);
  }
};

const destroyQuill = () => {
  if (quillInstance.value) {
    quillInstance.value.off("text-change");
    quillInstance.value = null;
    editorKey.value++; // Force re-render
    isInitialized.value = false;
  }
};

onMounted(() => {
  initializeQuill();
});

// Watch for modelValue changes
watch(
  () => props.modelValue,
  (newVal) => {
    if (quillInstance.value && newVal !== quillInstance.value.root.innerHTML) {
      quillInstance.value.root.innerHTML = newVal;
    }
  },
);

// Watch for editor element changes
watch(editorEl, (el) => {
  if (el && !isInitialized.value) {
    initializeQuill();
  }
});

// Clean up on unmount
onUnmounted(() => {
  destroyQuill();
});
</script>

<style>
.editor-container {
  min-height: 200px;
}

.editor-container .ql-editor {
  text-align: inherit;
  min-height: 200px;
}

/* For RTL languages */
.editor-container .ql-editor[dir="rtl"] {
  text-align: right;
}

/* For LTR languages */
.editor-container .ql-editor[dir="ltr"] {
  text-align: left;
}

/* Ensure toolbar is visible */
.ql-toolbar.ql-snow {
  display: flex;
  flex-wrap: wrap;
  border-radius: 4px 4px 0 0;
}

.ql-container.ql-snow {
  border-radius: 0 0 4px 4px;
}
</style>
