# leetcode-badge-github

Dynamic LeetCode stats card for your GitHub README, powered by Vercel serverless functions.

## Usage

```markdown
![LeetCode Stats](https://your-app.vercel.app/api/leetcode?username=YOUR_USERNAME)
```

### Options

| Parameter  | Default | Description                       |
|------------|---------|-----------------------------------|
| `username` | —       | Your LeetCode username (required) |
| `theme`    | `dark`  | `dark` or `light`                 |

### Light theme

```markdown
![LeetCode Stats](https://your-app.vercel.app/api/leetcode?username=YOUR_USERNAME&theme=light)
```

## Deploy

1. Fork this repo
2. Import into [Vercel](https://vercel.com)
3. Deploy — no env vars needed
4. Replace `your-app.vercel.app` in the badge URL with your deployment URL

## Local dev

```bash
npm install
npm run dev
# Visit http://localhost:3000/api/leetcode?username=YOUR_USERNAME
```

## Card

Shows: total solved, easy / medium / hard breakdown with progress bars, and global ranking.
