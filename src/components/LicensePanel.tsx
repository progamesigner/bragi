import { createEffect, createSignal, For, Show } from "solid-js";
import { t } from "~/lib/i18n";
import { StepArrowIcon } from "./ui/icons";
import Sheet from "./ui/Sheet";

type Entry = {
  name: string;
  version: string;
  identifier: string;
  text: string;
  repository: string;
};

export default function LicensePanel(props: { open: boolean; onClose: () => void }) {
  const [entries, setEntries] = createSignal<Entry[]>();
  const [failed, setFailed] = createSignal(false);
  createEffect(() => {
    if (!props.open || entries() || failed()) return;
    void fetch("/licenses/packages.json")
      .then((response) => {
        if (!response.ok) throw new Error("Licenses unavailable");
        return response.json();
      })
      .then(setEntries)
      .catch(() => setFailed(true));
  });
  return (
    <Sheet
      open={props.open}
      title={t("licenses.title")}
      closeLabel={t("licenses.close")}
      onClose={props.onClose}
    >
      <Show when={props.open}>
        <Show when={failed()}>
          <p role="status">{t("licenses.error")}</p>
        </Show>
        <Show when={!entries() && !failed()}>
          <p>{t("licenses.loading")}</p>
        </Show>
        <ul class="license-list">
          <For each={entries()}>
            {(entry) => (
              <li class="license-entry">
                <details>
                  <summary>
                    <span lang="en" class="license-name">
                      <StepArrowIcon />
                      {entry.name}
                    </span>
                    <span class="license-meta">
                      <span class="license-version">{entry.version}</span>
                      <span class="voice-badge">{entry.identifier}</span>
                    </span>
                  </summary>
                  <pre lang="en" class="license-text">
                    {entry.text}
                  </pre>
                </details>
                <a
                  class="top-nav-back license-repository"
                  href={entry.repository}
                  target="_blank"
                  rel="noreferrer"
                >
                  GitHub ↗
                </a>
              </li>
            )}
          </For>
        </ul>
      </Show>
    </Sheet>
  );
}
