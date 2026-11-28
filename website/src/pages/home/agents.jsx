import { styled } from 'goober';
import { Container, Section, SectionTitle, Lede, CopyButton } from '../../components/ui';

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
    gap: clamp(2rem, 5vw, 4rem);
    margin-top: clamp(2.5rem, 5vw, 3.5rem);
    align-items: start;

    @media (max-width: 58rem) {
        grid-template-columns: minmax(0, 1fr);
    }
`;

const Steps = styled('ol')`
    display: grid;
    gap: 1.75rem;
    margin: 0;
    padding: 0;
    list-style: none;

    h3 {
        margin-bottom: 0.625rem;
        font-size: 1.0625rem;
        font-weight: 600;
    }
`;

const Snippet = styled('div')`
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 0.5rem;
    padding: 0.75rem 0.5rem 0.75rem 1rem;
    border: 1px solid transparent;
    border-radius: 10px;
    background: var(--surface);
    box-shadow: 0 0 0 1px var(--line-strong), 0 1px 2px oklch(0 0 0 / 0.4);

    pre {
        margin: 0;
        padding-top: 0.2rem;
        min-width: 0;
        overflow-x: auto;
        color: var(--text);
        font-size: 0.875rem;
        line-height: 1.65;
        white-space: pre-wrap;
        overflow-wrap: anywhere;
    }
`;

const Index = styled('div')`
    border: 1px solid transparent;
    border-radius: 14px;
    background: var(--surface);
    box-shadow: 0 0 0 1px var(--line-strong), 0 1px 2px oklch(0 0 0 / 0.4),
        0 24px 48px -16px oklch(0 0 0 / 0.5);

    h3 {
        padding: 1rem 1.5rem;
        border-bottom: 1px solid var(--line);
        color: var(--faint);
        font-family: var(--font-mono);
        font-size: 0.8125rem;
        font-weight: 500;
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
        border-radius: 0 0 13px 13px;
    }
    code {
        color: var(--accent-strong);
        font-size: 0.9375rem;
        font-weight: 500;
    }
    span {
        color: var(--muted);
        font-size: 0.9375rem;
        line-height: 1.45;
    }
    @media (hover: hover) {
        &:hover {
            background: var(--surface-2);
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
    <Section id="agents" style="padding-top:0">
        <Container>
            <SectionTitle>Your agent can use goober too.</SectionTitle>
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
                <Index>
                    <h3>goober.rocks</h3>
                    {files.map((f) => (
                        <FileRow href={f.path}>
                            <code>{f.path}</code>
                            <span>{f.note}</span>
                        </FileRow>
                    ))}
                </Index>
            </Grid>
        </Container>
    </Section>
);
