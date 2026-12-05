"""DKS-42: python -I tools/pdb-paths.py <zip> ...
Lists the drive-letter path roots in each zip's DLLs and PDBs (ASCII and UTF-16) and fails on any folder of the build
PC: the K: drive, a user folder, the development tree or an xmake folder. The player's answer (20 Nov): the zip keeps the
PDB, with neutral paths. The toolchain's own folders (Visual Studio's and the Windows Kits' install folders) and the
build paths of Microsoft's prebuilt libraries are allowed. The same check as the PO's tools/po/pdbpaths.py in the suite's
PO folder."""
import collections
import re
import sys
import zipfile

ASCII = re.compile(rb"(?i)(?<![a-z])[a-z]:[\\/][\x20-\x7e]{0,120}")
WIDE = re.compile(rb"(?i)(?<![a-z]\x00)[a-z]\x00:\x00[\\/]\x00(?:[\x20-\x7e]\x00){0,120}")
LOCAL = re.compile(r"(?i)^k:|\\users\\|development|xmake")


def root(text):
    return "\\".join(re.split(r"[\\/]+", text)[:3])


def roots(data):
    found = collections.Counter()
    for m in ASCII.finditer(data):
        found[root(m.group().decode("ascii", "replace"))] += 1
    for m in WIDE.finditer(data):
        found[root(m.group().decode("utf-16-le", "replace"))] += 1
    return found


def main(zips):
    bad = 0
    for z in zips:
        print("==", z)
        with zipfile.ZipFile(z) as zf:
            for name in zf.namelist():
                if not name.lower().endswith((".dll", ".pdb")):
                    continue
                found = roots(zf.read(name))
                print("  ", name, sum(found.values()), "path strings")
                for r, k in found.most_common(12):
                    print("     ", k, r)
                hits = {r: k for r, k in found.items() if LOCAL.search(r)}
                for r, k in hits.items():
                    print("      LOCAL:", k, r)
                bad += sum(hits.values())
    print("local path strings:", bad, "(PASS)" if bad == 0 else "(FAIL)")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
