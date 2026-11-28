# Build verification: ctf-langflow-old:latest matches the shipped kit

Date 2026-11-28. Lane: build/image fidelity. Full transcript in `evidence-build.txt`.

## Verdict

The local image is the kit. It is linux/amd64, its first eight layers are byte
identical to the pinned base `langflowai/langflow` amd64 image at digest
`sha256:1e9cfdb0e1565b1187bdd3c6849493ecbd81627645214ab0537d7cbcdbdb454a`, and the
two layers on top are the two COPY steps of the kit Dockerfile (the `USER root`
step adds no content and dedupes into an empty base layer).
`/readflag` is mode 4755 root:root, is statically linked from `readflag.c`, and
prints `/flag` when a flag exists.

One fact contradicts the challenge text: in this build the langflow process runs
as **uid 0 (root)**, not as a non-root user. Detail in section 5. This matters for
how a win is proven, not for whether the kit is faithful.

## 1. Image identity

| Field | Value |
|---|---|
| Repo tag | `ctf-langflow-old:latest` |
| Image ID | `sha256:4e7c873cbb3e5dc95c0cdf30aaca0cecd0296e6237dfc5ed05cfd7be30f70be0` |
| Architecture | `amd64` (host Docker is arm64, so it runs emulated) |
| Os | `linux` |
| Created | `2026-11-28T11:06:27.551810603Z` |
| Size | 688198578 bytes (3.15 GB on disk) |
| Config.User | `root` |
| Entrypoint | `["python3","/ctf/start.py"]` |
| Cmd | null |
| Env | `CHALLENGE_VERSION=1.2.0`, `LANGFLOW_AUTO_LOGIN=true`, `DO_NOT_TRACK=true`, `LANGFLOW_HOST=0.0.0.0`, `LANGFLOW_PORT=7860` |

## 2. Base image digest: exact match

The requested digest is an OCI index. It resolves to:

- `linux/amd64` manifest `sha256:307fb62f510925eaf30c4ee1a24aaeb8201ea41ea1ac8c893f821a9c02246bac`
- `linux/arm64` manifest `sha256:3cd3078ad060dca70c6199ef657abb320cd1e05440e221ddcb53b746e3987fa9`
- two attestation manifests, one per platform

The amd64 manifest's config blob is
`sha256:3c41de86af41001f00cfa07384726a0246974a599f556ef658377d817a270a10`
(9561 bytes, sha256 recomputed from the downloaded bytes). Its `rootfs.diff_ids`
list has 8 entries. Local image layers 1 to 8 are those 8 entries, identical and
in the same order:

```
5d4427064ecc 146826fa3ca0 b3232f6d8e2e a9435642a9e3
2eb7c5261c95 266ca32f34c3 2a267c80bbd2 5f70bf18a086
```

Layers 9 and 10 are the only additions:

- `sha256:a733726bf780c972638fa1060e19d49ad00b0fa6134e4567dd9f5aeb7724f228` = `COPY --chmod=4755 /readflag /readflag`
- `sha256:a4e810e1b6a9acccb4831429ea60a35d831ea3d8e2af3904c018430ef81b1fd4` = `COPY start.py /ctf/start.py`

`docker image history` shows the top of the stack as `USER root`, `COPY --chmod=4755
/readflag`, `COPY start.py`, `ENV CHALLENGE_VERSION=1.2.0 ...`, `EXPOSE 7860/tcp`,
`ENTRYPOINT ["python3","/ctf/start.py"]`, `CMD []`, in that order, which is the
bottom half of `kit/langflow-old/Dockerfile` verbatim. Below it is the inherited
langflow image ending in `USER user`.

Caveat on method: comparing local layers against the manifest's compressed blob
digests (`09f376eb...`) is the wrong comparison and will always differ. The
correct comparison is against `rootfs.diff_ids`, done above.

## 3. Kit on disk equals the shipped attachment

`diff -r` over `attachments/langflow-old/kit/langflow-old` and
`challenges/langflow-old/kit/langflow-old` reports no differences. All four files
hash identically in both trees. `start.py` is `e3930c39f988...` and the copy
inside the image, extracted with `docker cp`, is the same 806 bytes with the same
sha256.

## 4. /readflag

- Path `/readflag`, mode `4755`, perms `-rwsr-xr-x`, owner `root:root`, size 754208.
- `sha256 92943dd1179b437922ad31c5521704ba373827f5d2bbc1c83a1fd51f52cea13d`.
- `file`: setuid ELF 64-bit LSB executable, x86-64, statically linked, BuildID `64cfd0545551cf277f7d712b6ee22e42122b8d49`, not stripped.
- `ldd`: not a dynamic executable, consistent with `gcc -static` in the Dockerfile.
- Embedded markers: `GCC: (Debian 14.2.0-19) 14.2.0` and the source name `readflag.c`.
- Symbols: `main` at `0x401570`, `_start` at `0x401620`.
- Behaviour with no `/flag` in the image: `docker run --rm --platform linux/amd64 --entrypoint /readflag ctf-langflow-old:latest` prints nothing and exits 1. That is what `readflag.c` does when `open` or `read` fails.
- Behaviour with `/flag` present as root:root 0400: prints the flag and exits 0.

## 5. The running container lf-old, and the one divergence

Read-only inspection while it was up (11:12 to 11:16Z):

| Fact | Value |
|---|---|
| Image | `sha256:4e7c873cbb3e5dc95c0cdf30aaca0cecd0296e6237dfc5ed05cfd7be30f70be0` (same ID as the verified image) |
| Config.User | `root` |
| Port | host 17860 to container 7860 |
| `docker exec lf-old id` | `uid=0(root) gid=0(root) groups=0(root)` |
| PID 1 | `python3 ... langflow run --host 0.0.0.0 --port 7860`, `Uid: 0 0 0 0` |
| PIDs 26 and 27 | also `uid=0` |
| langflow's own `os.getuid()` | `0`, `geteuid()` `0` |
| CapEff / CapBnd | `0x00000000000000c3` = CHOWN, DAC_OVERRIDE, SETGID, SETUID |
| NoNewPrivs | `0` |
| Seccomp | mode 2, one filter |
| `/flag` | `-r-------- root root 22` = `flag{local_test_1234}\n`, created 11:12:42Z |
| `/readflag` | `-rwsr-xr-x root root 754208`, same sha256 as the image copy |
| `docker exec lf-old /readflag` | printed `flag{local_test_1234}`, exit 0 |
| `docker exec lf-old sh -c 'cat /flag'` | printed `flag{local_test_1234}`, exit 0 |
| `/api/v1/version` | `{"version":"1.2.0","main_version":"1.2.0","package":"Langflow"}` |
| CHALLENGE_FLAG in PID 1 environ | absent, popped by `start.py` as its source says |

`ps` is not in the image, so process enumeration went through `/proc`.

The divergence. The kit README says "the langflow process runs as a non-root user,
so arbitrary file read is not enough". In this image it runs as root, and a plain
read of `/flag` succeeds. Two causes:

1. `kit/langflow-old/Dockerfile` sets `USER root` and never returns to the base
   image's `user` (uid 1000, created in the base with `useradd user -u 1000 -g 0`).
   `start.py` needs root to create `/flag` at `/` and to chmod it, so the flip to
   root is deliberate, but it also leaves the server running as root.
2. Neither `start.py` nor the Dockerfile calls `setuid` or `setgid`. The only
   "drops privileges" text is a docstring about capabilities.

The README's own run line uses `--cap-drop ALL --cap-add CHOWN --cap-add SETUID
--cap-add SETGID`, which yields `0xc1` (bits 0, 6, 7). lf-old carried `0xc3`, one
extra bit: `CAP_DAC_OVERRIDE`. So lf-old was not started with exactly the
documented flags either. Even with the documented flags, root owns `/flag` and the
owner read bit applies, so root still reads it directly.

Tested the model the README describes, in a throwaway container with no server:
create `/flag` root:root 0400 as root, then drop to uid 1000 with the documented
capability set. Result: direct read fails with `PermissionError [Errno 13]`, and
`/readflag` returns `flag{local_test_1234}` with rc 0. After `setuid` to a non-root
uid both CapPrm and CapEff are 0, so the capability variant makes no difference.

## 6. What the exploitation lane should take from this

- `/readflag` is present, setuid root, and works both as root and as uid 1000. It
  is the one path that is valid in either deployment, so a win should be proven by
  executing `/readflag` and capturing its stdout.
- A payload that only reads `/flag` proves less. Locally it succeeds because the
  server is root. If the remote really runs unprivileged, that payload fails
  remotely, and the local run would be a false positive.
- `NoNewPrivs` is 0 and `CAP_SETUID` is in the bounding set, so the setuid binary
  is honoured in this environment.
- The kit's `/flag` content locally is `flag{local_test_1234}`, a placeholder. The
  real flag only exists on the remote.

## 7. Incident: lf-old was killed by another process

At 11:19:04Z another process exec'd into lf-old (`sed` of
`langflow/services/auth/utils.py`). At 11:19:22Z Docker recorded `kill lf-old`
with `signal=9`. The container died at 11:19:53Z with exit code 137 and
`execDuration=402`, and was destroyed at 11:20:30Z because it had been created
with `--rm`. Port 17860 stopped answering.

This lane never issued stop, kill or rm against lf-old. Its commands against that
container were reads only: `docker inspect`, `docker exec` with `id`, `ls`, `stat`,
`cat /flag`, `/readflag` and `/proc` reads. The two throwaway containers this lane
started used `--entrypoint /bin/sh` with no langflow server and no published port,
and were removed with `--rm`.

All the container evidence in section 5 was captured between 11:12 and 11:16Z,
before the kill, so nothing in this report depends on lf-old still existing.

## 8. Limits of this verification

- The byte-identical rebuild of `/readflag` did not run. The pinned build stage
  `debian:trixie-slim@sha256:a72b4433...` is not in the local store (the only
  local trixie-slim is `sha256:8aa5a7bf...`), and the pull plus apt-get plus gcc
  did not finish inside the command window at host load average 64. Provenance
  rests on the embedded `readflag.c` string, the embedded compiler string
  `GCC: (Debian 14.2.0-19) 14.2.0`, the static link, BuildID `64cfd054...`, the
  `COPY --chmod=4755` step in the image history, and behaviour identical to the
  kit source: one `/flag` string, exit 1 and no output when the file is missing,
  flag on stdout and exit 0 when it is present.
- Only the amd64 path was verified. The arm64 manifest of the base was resolved
  but not compared, because the local image is amd64 only.
- The remote instance was not touched. Whether the remote runs root or unprivileged
  is unknown from here; the local kit runs root, as shown in section 5.
