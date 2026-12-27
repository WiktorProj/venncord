/*
* Vencord, a Discord client mod
* Copyright (c) 2026 Vendicated and contributors*
* SPDX-License-Identifier: GPL-3.0-or-later
*/

import { Devs } from "@utils/constants";
import definePlugin from "@utils/types";
import katex from "katex";

let sht: HTMLLinkElement | undefined;

export default definePlugin({
    name: "TexText",
    description: "Renders $$these$$ as cool math tex! Powered by KaTeX",
    authors: [{ name: "wk", id: 908021436113903616n }],
    patches: [
        {
            find: "AUTO_MODERATION_SYSTEM_MESSAGE_RULES:",
            replacement: {
                match: /(\i)=\(0,(\i)\.A\)\(\[(\i),(\i)\]\)/,
                replace: "$1=$self.texify((0,$2.A)([$3,$4]))"
            }
        },
        {
            find: "strikethrough:\"~~\",",
            replacement: [
                {
                    match: /strikethrough:"~~",/,
                    replace: '$&tex:"$$$$",'
                },
                {
                    match: /"`","\|"(?=\])/,
                    replace: '$&,"$$"'
                },
                {
                    match: /(\i)\((\i),(\i),(\i),"\|\|","spoiler"\),/,
                    replace: '$&$1($2,$3,$4,"$$$$","tex"),'
                }
            ]
        },
        {
            find: "Slate: Unknown markdown rule",
            replacement: [
                {
                    match: /spoiler:\{type:"inlineStyle"/,
                    replace: 'tex:{type:"inlineStyle",before:"$$$$",after:"$$$$"},$&'
                },
                {
                    match: /case"spoiler":/,
                    replace: '$&case"tex":'
                }
            ]
        },
        {
            find: "Slate: Unknown decoration attribute",
            replacement: {
                match: /inlineCode:(\i)\.inlineCode,/,
                replace: "$&tex:$1.inlineCode,"
            }
        },
    ],

    start() {
        sht = document.createElement("link");
        sht.rel = "stylesheet";
        sht.href = `https://cdn.jsdelivr.net/npm/katex@${katex.version}/dist/katex.min.css`;
        document.head.appendChild(sht);
    },
    stop() { sht?.remove(); },
    texify(r: any) {
        r.tex = {
            order: r.text.order - 1,
            requiredFirstCharacters: ["$"],
            match: (source: string) => /^\$\$(.+?)\$\$/.exec(source),
            parse(capture: RegExpExecArray) { return { tex: capture[1] }; },
            react: (node: any, _: any, state: any) => (
                <span
                    key={state.key}
                    dangerouslySetInnerHTML={{
                        __html: katex.renderToString(node.tex, {
                            throwOnError: false,
                            displayMode: false,
                            maxSize: 10,
                            maxExpand: 100
                        })
                    }}
                />
            )
        };
        return r;
    }
});
