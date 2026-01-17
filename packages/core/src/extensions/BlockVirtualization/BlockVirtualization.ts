import { Extension } from "@tiptap/core";
import { Plugin, PluginKey } from "@tiptap/pm/state";

export const BlockVirtualizationExtension = Extension.create({
  name: "blockVirtualization",

  addOptions() {
    return {
      enabled: false,
      rootMargin: "200px",
      threshold: 0.1,
    };
  },

  addProseMirrorPlugins() {
    if (!this.options.enabled) {
      return [];
    }

    const pluginKey = new PluginKey("blockVirtualization");

    return [
      new Plugin({
        key: pluginKey,
        view: (view) => {
          const observerOptions = {
            root: view.dom,
            rootMargin: this.options.rootMargin,
            threshold: this.options.threshold,
          };

          const observer = new IntersectionObserver(
            (entries) => {
              entries.forEach((entry) => {
                const blockOuter = entry.target.closest(".bn-block-outer");
                if (blockOuter) {
                  if (entry.isIntersecting) {
                    blockOuter.classList.remove("bn-block-hidden");
                    blockOuter.classList.add("bn-block-visible");
                  } else {
                    blockOuter.classList.add("bn-block-hidden");
                    blockOuter.classList.remove("bn-block-visible");
                  }
                }
              });
            },
            observerOptions
          );

          const observeBlocks = () => {
            const blocks = view.dom.querySelectorAll(".bn-block");
            blocks.forEach((block) => {
              observer.observe(block);
            });
          };

          observeBlocks();

          return {
            update: () => {
              observeBlocks();
            },
            destroy: () => {
              observer.disconnect();
            },
          };
        },
      }),
    ];
  },
});
