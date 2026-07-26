<template>
  <div class="border border-border rounded-lg bg-white overflow-hidden flex flex-col font-body">
    <!-- Toolbar -->
    <div
      v-if="editor"
      class="flex flex-wrap gap-1 p-2 bg-mist border-b border-border select-none"
    >
      <button
        type="button"
        class="p-2 rounded-md hover:bg-white hover:shadow-xs text-charcoal/80 hover:text-navy cursor-pointer focus:outline-none transition-all duration-200"
        :class="{ 'bg-white text-electric-blue! shadow-xs': editor.isActive('bold') }"
        title="Bold"
        @click="editor.chain().focus().toggleBold().run()"
      >
        <BoldIcon class="w-4 h-4" />
      </button>

      <button
        type="button"
        class="p-2 rounded-md hover:bg-white hover:shadow-xs text-charcoal/80 hover:text-navy cursor-pointer focus:outline-none transition-all duration-200"
        :class="{ 'bg-white text-electric-blue! shadow-xs': editor.isActive('italic') }"
        title="Italic"
        @click="editor.chain().focus().toggleItalic().run()"
      >
        <ItalicIcon class="w-4 h-4" />
      </button>

      <button
        type="button"
        class="p-2 rounded-md hover:bg-white hover:shadow-xs text-charcoal/80 hover:text-navy cursor-pointer focus:outline-none transition-all duration-200"
        :class="{ 'bg-white text-electric-blue! shadow-xs': editor.isActive('strike') }"
        title="Strike"
        @click="editor.chain().focus().toggleStrike().run()"
      >
        <StrikethroughIcon class="w-4 h-4" />
      </button>

      <div class="w-[1px] h-6 bg-border mx-1 self-center"></div>

      <!-- Headers (conditional based on simple vs full toolbar mode) -->
      <button
        type="button"
        class="p-2 rounded-md hover:bg-white hover:shadow-xs text-charcoal/80 hover:text-navy cursor-pointer focus:outline-none transition-all duration-200"
        :class="{ 'bg-white text-electric-blue! shadow-xs': editor.isActive('heading', { level: 2 }) }"
        title="Heading 2"
        v-if="toolbarMode === 'full'"
        @click="editor.chain().focus().toggleHeading({ level: 2 }).run()"
      >
        <span class="text-xs font-extrabold leading-none">H2</span>
      </button>

      <button
        type="button"
        class="p-2 rounded-md hover:bg-white hover:shadow-xs text-charcoal/80 hover:text-navy cursor-pointer focus:outline-none transition-all duration-200"
        :class="{ 'bg-white text-electric-blue! shadow-xs': editor.isActive('heading', { level: 3 }) }"
        title="Heading 3"
        @click="editor.chain().focus().toggleHeading({ level: 3 }).run()"
      >
        <span class="text-xs font-extrabold leading-none">H3</span>
      </button>

      <div class="w-[1px] h-6 bg-border mx-1 self-center"></div>

      <!-- Lists -->
      <button
        type="button"
        class="p-2 rounded-md hover:bg-white hover:shadow-xs text-charcoal/80 hover:text-navy cursor-pointer focus:outline-none transition-all duration-200"
        :class="{ 'bg-white text-electric-blue! shadow-xs': editor.isActive('bulletList') }"
        title="Bullet List"
        @click="editor.chain().focus().toggleBulletList().run()"
      >
        <ListIcon class="w-4 h-4" />
      </button>

      <button
        type="button"
        class="p-2 rounded-md hover:bg-white hover:shadow-xs text-charcoal/80 hover:text-navy cursor-pointer focus:outline-none transition-all duration-200"
        :class="{ 'bg-white text-electric-blue! shadow-xs': editor.isActive('orderedList') }"
        title="Ordered List"
        @click="editor.chain().focus().toggleOrderedList().run()"
      >
        <ListOrderedIcon class="w-4 h-4" />
      </button>

      <!-- Blockquote / Code (full mode) -->
      <template v-if="toolbarMode === 'full'">
        <button
          type="button"
          class="p-2 rounded-md hover:bg-white hover:shadow-xs text-charcoal/80 hover:text-navy cursor-pointer focus:outline-none transition-all duration-200"
          :class="{ 'bg-white text-electric-blue! shadow-xs': editor.isActive('blockquote') }"
          title="Blockquote"
          @click="editor.chain().focus().toggleBlockquote().run()"
        >
          <QuoteIcon class="w-4 h-4" />
        </button>

        <button
          type="button"
          class="p-2 rounded-md hover:bg-white hover:shadow-xs text-charcoal/80 hover:text-navy cursor-pointer focus:outline-none transition-all duration-200"
          :class="{ 'bg-white text-electric-blue! shadow-xs': editor.isActive('code') }"
          title="Code"
          @click="editor.chain().focus().toggleCode().run()"
        >
          <CodeIcon class="w-4 h-4" />
        </button>

        <button
          type="button"
          class="p-2 rounded-md hover:bg-white hover:shadow-xs text-charcoal/80 hover:text-navy cursor-pointer focus:outline-none transition-all duration-200"
          :class="{ 'bg-white text-electric-blue! shadow-xs': editor.isActive('codeBlock') }"
          title="Code Block"
          @click="editor.chain().focus().toggleCodeBlock().run()"
        >
          <TerminalIcon class="w-4 h-4" />
        </button>
      </template>

      <div class="w-[1px] h-6 bg-border mx-1 self-center"></div>

      <!-- Links & Images -->
      <button
        type="button"
        class="p-2 rounded-md hover:bg-white hover:shadow-xs text-charcoal/80 hover:text-navy cursor-pointer focus:outline-none transition-all duration-200"
        :class="{ 'bg-white text-electric-blue! shadow-xs': editor.isActive('link') }"
        title="Insert Link"
        @click="setLink"
      >
        <LinkIcon class="w-4 h-4" />
      </button>

      <button
        type="button"
        class="p-2 rounded-md hover:bg-white hover:shadow-xs text-charcoal/80 hover:text-navy cursor-pointer focus:outline-none transition-all duration-200"
        title="Insert Image URL"
        v-if="toolbarMode === 'full'"
        @click="insertImage"
      >
        <ImageIcon class="w-4 h-4" />
      </button>

      <button
        type="button"
        class="p-2 rounded-md hover:bg-white hover:shadow-xs text-charcoal/80 hover:text-navy cursor-pointer focus:outline-none transition-all duration-200"
        title="Horizontal Rule"
        v-if="toolbarMode === 'full'"
        @click="editor.chain().focus().setHorizontalRule().run()"
      >
        <MinusIcon class="w-4 h-4" />
      </button>

      <div class="flex-1"></div>

      <!-- Undo / Redo -->
      <button
        type="button"
        class="p-2 rounded-md hover:bg-white hover:shadow-xs text-charcoal/80 hover:text-navy cursor-pointer focus:outline-none transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed"
        title="Undo"
        :disabled="!editor.can().undo()"
        @click="editor.chain().focus().undo().run()"
      >
        <UndoIcon class="w-4 h-4" />
      </button>

      <button
        type="button"
        class="p-2 rounded-md hover:bg-white hover:shadow-xs text-charcoal/80 hover:text-navy cursor-pointer focus:outline-none transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed"
        title="Redo"
        :disabled="!editor.can().redo()"
        @click="editor.chain().focus().redo().run()"
      >
        <RedoIcon class="w-4 h-4" />
      </button>
    </div>

    <!-- Editor Area -->
    <editor-content
      :editor="editor"
      class="prose prose-sm max-w-none focus:outline-none bg-white p-4 overflow-y-auto blog-prose"
      :style="{ minHeight: minHeight, maxHeight: maxHeight || '600px' }"
    />
  </div>
</template>

<script setup lang="ts">
import { useEditor, EditorContent } from '@tiptap/vue-3'
import StarterKit from '@tiptap/starter-kit'
import Placeholder from '@tiptap/extension-placeholder'
import Link from '@tiptap/extension-link'
import Image from '@tiptap/extension-image'
import { watch } from 'vue'
import {
  Bold as BoldIcon,
  Italic as ItalicIcon,
  Strikethrough as StrikethroughIcon,
  List as ListIcon,
  ListOrdered as ListOrderedIcon,
  Quote as QuoteIcon,
  Code as CodeIcon,
  Terminal as TerminalIcon,
  Link as LinkIcon,
  Image as ImageIcon,
  Minus as MinusIcon,
  Undo as UndoIcon,
  Redo as RedoIcon
} from 'lucide-vue-next'

interface Props {
  modelValue: string
  placeholder?: string
  toolbarMode?: 'full' | 'simple'
  minHeight?: string
  maxHeight?: string
}

const props = withDefaults(defineProps<Props>(), {
  placeholder: 'Start writing...',
  toolbarMode: 'full',
  minHeight: '300px'
})

const emit = defineEmits<{
  (e: 'update:modelValue', val: string): void
}>()

const editor = useEditor({
  content: props.modelValue,
  extensions: [
    StarterKit.configure({
      heading: {
        levels: [2, 3]
      }
    }),
    Placeholder.configure({
      placeholder: props.placeholder
    }),
    Link.configure({
      openOnClick: false,
      HTMLAttributes: {
        class: 'text-electric-blue underline cursor-pointer font-semibold'
      }
    }),
    Image.configure({
      HTMLAttributes: {
        class: 'rounded-lg max-w-full my-4 mx-auto block shadow-md'
      }
    })
  ],
  onUpdate: ({ editor }) => {
    emit('update:modelValue', editor.getHTML())
  }
})

// Watch modelValue changes from parent to synchronize
watch(() => props.modelValue, (newVal) => {
  const isSame = editor.value?.getHTML() === newVal
  if (isSame) return
  editor.value?.commands.setContent(newVal, { emitUpdate: false })
})

function setLink() {
  if (!editor.value) return
  const previousUrl = editor.value.getAttributes('link').href
  const url = window.prompt('Enter website URL:', previousUrl)
  
  if (url === null) return
  if (url === '') {
    editor.value.chain().focus().extendMarkRange('link').unsetLink().run()
    return
  }
  
  editor.value.chain().focus().extendMarkRange('link').setLink({ href: url }).run()
}

function insertImage() {
  if (!editor.value) return
  const url = window.prompt('Enter Image URL:')
  if (url) {
    editor.value.chain().focus().setImage({ src: url }).run()
  }
}
</script>

<style>
/* Adjust spacing for Tiptap focus borders and placeholder */
.tiptap {
  min-height: inherit;
}
.tiptap:focus {
  outline: none;
}
.tiptap p.is-editor-empty:first-child::before {
  color: #adb5bd;
  content: attr(data-placeholder);
  float: left;
  height: 0;
  pointer-events: none;
}
/* Style styling blocks inside rich text editor to align with frontend styling */
.blog-prose h2 {
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--color-navy);
  margin-top: 1.5rem;
  margin-bottom: 0.75rem;
}
.blog-prose h3 {
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--color-navy);
  margin-top: 1.25rem;
  margin-bottom: 0.5rem;
}
.blog-prose p {
  line-height: 1.625;
  margin-bottom: 1rem;
}
.blog-prose ul {
  list-style-type: disc;
  padding-left: 1.5rem;
  margin-bottom: 1rem;
}
.blog-prose ol {
  list-style-type: decimal;
  padding-left: 1.5rem;
  margin-bottom: 1rem;
}
.blog-prose blockquote {
  border-left: 4px solid var(--color-electric-blue);
  padding-left: 1rem;
  font-style: italic;
  color: var(--color-charcoal);
  margin: 1rem 0;
}
.blog-prose code {
  background-color: #f7f9fc;
  padding: 0.2rem 0.4rem;
  border-radius: 4px;
  font-family: monospace;
  font-size: 0.875em;
  color: #d63384;
}
.blog-prose pre {
  background-color: var(--color-navy);
  color: #f7f9fc;
  padding: 1rem;
  border-radius: 8px;
  overflow-x: auto;
  margin-bottom: 1rem;
}
.blog-prose pre code {
  background-color: transparent;
  padding: 0;
  color: inherit;
  font-size: inherit;
}
</style>
