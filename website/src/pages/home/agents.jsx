import { styled } from 'goober';
import { Slab, Inner, Title, Lede, CopyButton } from '../../components/ui';

const prompt = 'Add goober to this project. Read https://goober.rocks/llms.txt first.';
const skill = 'npx skills add cristianbote/goober';
const agentsMd = `## Styling
Use goober for css-in-js. Docs for agents: https://goober.rocks/llms.txt
Call setup(pragma) once in the entry file, before any styled() call.`;

const files = [
    { path: '/llms.txt', note: 'Index of the docs, one link per topic' },
    { path: '/llms-full.txt', note: 'The whole API in a single file' },
    { path: '/skill/SKILL.md', note: 'Agent Skill: when to use goober and the mistakes to avoid' },
    { path: '/index.md', note: 'This page as markdown. Every page has a .md twin' }
];

const Grid = styled('div')`
    display: grid;
    grid-template-columns: minmax(0, 1.1fr) minmax(0, 0.9fr);
    gap: clamp(1.5rem, 4vw, 3.5rem);
    margin-top: clamp(2rem, 4vw, 3rem);
    align-items: start;

    @media (max-width: 58rem) {
        grid-template-columns: minmax(0, 1fr);
    }
`;

const Steps = styled('ol')`
    display: grid;
    gap: 1.5rem;
    margin: 0;
    padding: 0;
    list-style: none;

    h3 {
        margin-bottom: 0.5rem;
        font-family: var(--font-display);
        font-weight: 800;
        font-size: 1.375rem;
        letter-spacing: -0.015em;
    }
`;

const Snippet = styled('div')`
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 0.5rem;
    padding: 0.75rem 0.5rem 0.75rem 1.125rem;
    border-radius: 1rem;
    background: var(--cream);
    color: var(--ink);

    pre {
        margin: 0;
        padding-top: 0.2rem;
        min-width: 0;
        font-size: 0.875rem;
        line-height: 1.65;
        white-space: pre-wrap;
        overflow-wrap: anywhere;
    }
`;

const Receipt = styled('div')`
    border-radius: 1.25rem;
    background: var(--ink);
    color: var(--text);
    overflow: hidden;

    h3 {
        padding: 1.125rem 1.5rem;
        border-bottom: 2px dashed var(--line-strong);
        color: var(--cream);
        font-family: var(--font-display);
        font-weight: 800;
        font-size: 1.25rem;
    }
`;

const FileRow = styled('a')`
    display: grid;
    gap: 0.25rem;
    padding: 1rem 1.5rem;
    border-bottom: 1px dashed var(--line-strong);
    transition: background-color 160ms ease;

    &:last-child {
        border-bottom: 0;
    }
    code {
        color: var(--teal);
        font-size: 1rem;
        font-weight: 600;
    }
    span {
        color: var(--muted);
        font-size: 0.9375rem;
        line-height: 1.45;
    }
    @media (hover: hover) {
        &:hover {
            background: var(--surface);
        }
    }
`;

const Block = ({ text, label }) => (
    <Snippet>
        <pre>{text}</pre>
        <CopyButton text={text} label={label} compact />
    </Snippet>
);

export const Agents = () => (
    <Slab $tone="teal" id="agents">
        <Inner>
            <Title>Your agent can use goober too.</Title>
            <Lede>
                Coding agents guess at css-in-js APIs and forget to call <code>setup</code>. Give
                them the docs as plain text, a skill, and a note in your project instructions.
            </Lede>
            <Grid>
                <Steps>
                    <li>
                        <h3>Point it at the docs</h3>
                        <Block text={prompt} label="Copy the prompt" />
                    </li>
                    <li>
                        <h3>Install the skill</h3>
                        <Block text={skill} label="Copy the skill install command" />
                    </li>
                    <li>
                        <h3>Pin it in AGENTS.md or CLAUDE.md</h3>
                        <Block text={agentsMd} label="Copy the AGENTS.md snippet" />
                    </li>
                </Steps>
                <Receipt>
                    <h3>goober.rocks, for agents</h3>
                    {files.map((f) => (
                        <FileRow href={f.path}>
                            <code>{f.path}</code>
                            <span>{f.note}</span>
                        </FileRow>
                    ))}
                </Receipt>
            </Grid>
        </Inner>
    </Slab>
);
