export const site = {
  name: 'Manraj Singh',
  wordmark: 'mxnrj.me',
  role: 'Systems Developer @ IRIS',
  study: 'CDS @ NITK',
  location: 'India',
  status: 'open to opportunities',
  intro:
    "I'm Manraj — a computational data science student at NITK Surathkal and systems developer at IRIS. I build and break things across systems, networking, and distributed systems, and I write about what I learn along the way.",
  now: "Right now I'm hacking on infrastructure tooling at IRIS, reading up on consensus protocols, and slowly rebuilding my homelab on Rust services.",
};

export const socials = [
  { label: 'GitHub', href: 'https://github.com/Manraj-Singh18' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/singh-manraj/' },
  { label: 'Email', href: 'mailto:manraj_singh18@outlook.com' },
];

export const interests = [
  'Systems Programming',
  'Distributed Systems',
  'Networking',
  'Rust',
  'Databases',
  'Infrastructure',
];

export const projects = [
  {
    title: 'quill',
    href: 'https://github.com/Manraj-Singh18/quill',
    summary:
      'A tiny static site generator with content collections, used to power this very site. Focused on zero-config builds and sub-second incremental rebuilds.',
    tags: ['Rust', 'CLI'],
    status: 'ongoing',
    featured: true,
  },
  {
    title: 'raft-lite',
    href: 'https://github.com/Manraj-Singh18/raft-lite',
    summary:
      'An educational Raft consensus implementation with a pluggable transport, built to understand leader election, log replication and snapshotting from first principles.',
    tags: ['Go', 'Distributed Systems'],
    status: 'completed',
    featured: true,
  },
  {
    title: 'packetcat',
    href: 'https://github.com/Manraj-Singh18/packetcat',
    summary:
      'A TUI packet inspector for lab networks — live capture, protocol dissectors and BPF filtering without leaving the terminal.',
    tags: ['Rust', 'Networking'],
    status: 'ongoing',
    featured: true,
  },
  {
    title: 'kvstore',
    href: 'https://github.com/Manraj-Singh18/kvstore',
    summary:
      'An LSM-tree key-value store with WAL, memtable flushes and bloom filters. Written as a deep dive into how storage engines actually work.',
    tags: ['C++', 'Databases'],
    status: 'completed',
  },
  {
    title: 'grid-scheduler',
    href: 'https://github.com/Manraj-Singh18/grid-scheduler',
    summary:
      'A lab-cluster job scheduler with fair-share queuing and backfilling, scraped from real usage at the campus computing grid.',
    tags: ['Python', 'Infrastructure'],
    status: 'completed',
  },
  {
    title: 'dnsbench',
    href: 'https://github.com/Manraj-Singh18/dnsbench',
    summary:
      'A DNS resolution benchmarking harness that measures tail latency across resolvers, with per-record-type breakdowns and flamegraph output.',
    tags: ['Go', 'Networking'],
    status: 'ongoing',
  },
];

export const contributions = [
  {
    title: 'IRIS · Campus Portal',
    href: 'https://github.com/iris-nitk',
    description:
      'Backend services for the institute portal: timetable APIs, notification fan-out and a caching layer that cut p95 response times by 60%.',
    tags: ['Django', 'PostgreSQL', 'Redis'],
    logo: '/logos/iris.svg',
  },
  {
    title: 'IRIS · Infra Tooling',
    href: 'https://github.com/iris-nitk',
    description:
      'Internal deployment tooling — Ansible playbooks, health-check dashboards and zero-downtime rollout scripts for student-run infrastructure.',
    tags: ['Ansible', 'Docker', 'Grafana'],
    logo: '/logos/iris.svg',
  },
  {
    title: 'NITK · Winter of Code',
    href: 'https://github.com/iris-nitk',
    description:
      'Mentored first-year contributors through guided issues across IRIS repositories; reviewed 40+ pull requests during the programme.',
    tags: ['Mentoring', 'Review'],
    logo: '/logos/iris.svg',
  },
  {
    title: 'raft-lite',
    href: 'https://github.com/Manraj-Singh18/raft-lite',
    description:
      'Educational Raft implementation maintained as a reference for fellow students studying distributed systems courses.',
    tags: ['Go', 'Consensus'],
    logo: '/logos/manraj.svg',
  },
  {
    title: 'packetcat',
    href: 'https://github.com/Manraj-Singh18/packetcat',
    description:
      'Ongoing work on protocol dissectors and offline capture analysis; accepts issues from the campus networking club.',
    tags: ['Rust', 'Networking'],
    logo: '/logos/manraj.svg',
  },
  {
    title: 'kvstore',
    href: 'https://github.com/Manraj-Singh18/kvstore',
    description:
      'Open storage-engine experiments — benchmark suites and write-amplification studies published alongside the code.',
    tags: ['C++', 'Storage'],
    logo: '/logos/manraj.svg',
  },
];

export const writingCategories = [
  'All',
  'Systems',
  'Networking',
  'Distributed Systems',
  'Tooling',
];
