set_xmakever("3.0.0")

includes("lib/commonlibsse-ng")

local PLUGIN_NAME = "MiniPets"
-- bump this for releases
local PLUGIN_VERSION = "1.9.19-beta"
-- the DLL's FileVersion is numbers only (1.9.10.0); ProductVersion keeps the label, from the project's version
local PLUGIN_FILE_VERSION = PLUGIN_VERSION:match("^(%d+%.%d+%.%d+)")
local PACKAGE_NAME = "dovahhub-minipets"
local VIEW_NAME = "MiniPets"
-- the MiniPets tab lives inside DovahHub's view folder
local HUB_MODULE_DIR = path.join("PrismaUI", "views", "DovahHub", "modules", "pets")

set_project(PLUGIN_NAME)
set_version(PLUGIN_VERSION)
set_license("GPL-3.0-or-later")
set_languages("c++23")
set_warnings("allextra")
add_defines("UNICODE", "_UNICODE")
set_policy("package.requires_lock", true)

add_rules("mode.release")
add_rules("plugin.vsxmake.autoupdate")

target(PLUGIN_NAME)
    add_deps("commonlibsse-ng")
    -- the release runs every test file before it zips (the suite's rule): the C++ ones are built first
    add_deps("MiniPets_tests")
    add_rules("commonlibsse-ng.plugin", {
        name = PLUGIN_NAME,
        author = "KezC7",
        description = "Pixel-art HUD companions that celebrate your XP and level-ups"
    })
    -- the DLL's own version: numbers only, so FileVersion reads 1.9.10.0
    set_version(PLUGIN_FILE_VERSION)
    -- the PDB ships beside the DLL so crash logs name functions (the suite's rule); /DEBUG would turn the linker's
    -- unused-code removal off, so it is asked for again. DMP-22: the debug information goes in each object (/Z7) and
    -- the linker writes the PDB, because /Zi's shared compile PDB fails (C1090) through the neutral paths
    set_symbols("debug", "embed")
    add_ldflags("/OPT:REF", "/OPT:ICF", {force = true})
    add_files("src/**.cpp", "keyhandler/**.cpp")
    add_headerfiles("src/**.h", "keyhandler/**.h")
    add_includedirs("src", "keyhandler")
    set_pcxxheader("src/pch.h")

    -- the version resource and plugin declaration are generated from templates; drop the copies
    -- from the last build so a version bump always lands in the DLL
    on_load(function (target)
        os.tryrm(path.join(target:autogendir(), "commonlib-plugin.rc"))
        os.tryrm(path.join(target:autogendir(), "commonlibsse-ng-plugin.cpp"))
    end)

    after_build(function (target)
        local distdir = path.join(os.projectdir(), "dist", PLUGIN_NAME .. "_" .. PLUGIN_VERSION)
        local viewdir = path.join(distdir, "PrismaUI", "views", VIEW_NAME)
        local plugindir = path.join(distdir, "SKSE", "plugins")

        os.tryrm(distdir)
        os.mkdir(viewdir)
        os.mkdir(plugindir)
        os.cp(path.join(os.projectdir(), "view", "*"), viewdir)
        os.cp(target:targetfile(), plugindir)

        -- DovahHub's MiniPets tab: the shared scripts are copied from view/ so they can't drift
        local hubsrc = path.join(os.projectdir(), "hub", "modules", "pets")
        os.cp(path.join(os.projectdir(), "view", "i18n.js"), hubsrc)
        os.cp(path.join(os.projectdir(), "view", "pet-life.js"), hubsrc)
        os.cp(path.join(os.projectdir(), "view", "pet-sprites.js"), hubsrc)
        os.cp(path.join(os.projectdir(), "view", "pet-motion.css"), hubsrc)
        local hubdir = path.join(distdir, HUB_MODULE_DIR)
        os.mkdir(hubdir)
        os.cp(path.join(hubsrc, "*"), hubdir)

        -- licence texts go with the DLL (GPL plus the bundled libraries)
        local licensedir = path.join(plugindir, PLUGIN_NAME .. "-licenses")
        os.mkdir(licensedir)
        os.cp(path.join(os.projectdir(), "LICENSE"), path.join(licensedir, "LICENSE.txt"))
        os.cp(path.join(os.projectdir(), "THIRD-PARTY-NOTICES.md"), licensedir)
        os.cp(path.join(os.projectdir(), "licenses", "*"), licensedir)

        local symbolfile = target:symbolfile()
        if symbolfile and os.isfile(symbolfile) then
            os.cp(symbolfile, plugindir)
        end

        cprint("${bright green}created distribution folder: ${clear}dist/%s_%s", PLUGIN_NAME, PLUGIN_VERSION)

        -- every test file in the repo, before anything is zipped; any failure stops the build
        import("core.project.project")
        local nodetests = os.files(path.join(os.projectdir(), "tests", "*.test.js"))
        table.sort(nodetests)
        local nodeargs = {"--test"}
        for _, file in ipairs(nodetests) do
            table.insert(nodeargs, file)
        end
        os.execv("node", nodeargs)
        local cpptests = os.files(path.join(os.projectdir(), "tests", "cpp", "*.cpp"))
        os.execv(project.target("MiniPets_tests"):targetfile())
        local pytests = os.files(path.join(os.projectdir(), "tools", "test-*.py"))
        for _, file in ipairs(pytests) do
            os.execv("python", {file})
        end
        cprint("${bright green}ran every test file: ${clear}%d of %d (%d node, %d C++ in MiniPets_tests, %d Python)",
            #nodetests + #cpptests + #pytests, #nodetests + #cpptests + #pytests, #nodetests, #cpptests, #pytests)

        -- a release is built by Visual Studio 2022 (MSVC 14.4x) throughout: a newer toolset, or one object a newer
        -- one compiled, needs a newer Visual C++ runtime on the player's PC. tools/build-release.ps1 names the
        -- version it wants and the DLL is checked before anything is zipped; a plain build is not checked
        local wanted = os.getenv("MINIPETS_LINKER")
        if wanted and wanted ~= "" then
            os.execv("python", {"-I", path.join(os.projectdir(), "tools", "dll-toolset.py"), target:targetfile(),
                "--linker", wanted, "--below", os.getenv("MINIPETS_BUILD_BELOW") or "35700"})
        end

        -- zip for MO2, SKSE/ and PrismaUI/ at the root
        import("utils.archive")
        local zipname = PACKAGE_NAME .. "-" .. PLUGIN_VERSION .. ".zip"
        local zipfile = path.join(os.projectdir(), zipname)
        os.tryrm(zipfile)
        archive.archive(zipfile, {"SKSE", "PrismaUI"}, {curdir = distdir, recurse = true})
        -- no compiled Papyrus script may carry the compiling PC's names; MiniPets ships none
        os.execv("python", {path.join(os.projectdir(), "tools", "pex-header.py"), "check", "--allow-none", zipfile})
        -- only MiniPets' own files ship: every entry is checked against tools/zip-allowlist.txt (DMP-19)
        local allowlist = path.join(os.projectdir(), "tools", "zip-allowlist.py")
        local own = try { function () os.execv("python", {"-I", allowlist, path.join(os.projectdir(), "tools", "zip-allowlist.txt"), zipfile}) return true end }
        if not own then
            os.tryrm(zipfile)
            raise("an entry in the zip is not in tools/zip-allowlist.txt; the zip was deleted")
        end
        -- no entry, the DLL included, may hold a user-folder path or the name of whoever ran this build (read from
        -- the environment by the tool, never written down); tools/build-release.ps1 keeps both out of the build
        local scan = path.join(os.projectdir(), "tools", "zip-user-scan.py")
        local clean = try { function () os.execv("python", {"-I", scan, zipfile}) return true end }
        if not clean then
            os.tryrm(zipfile)
            raise("an entry in the zip names the build's user or a user folder; the zip was deleted")
        end
        cprint("${bright green}created MO2 package: ${clear}%s", zipname)
    end)

-- the settings-file migration, run without the game: xmake build MiniPets_tests && xmake run MiniPets_tests
target("MiniPets_tests")
    set_kind("binary")
    set_default(false)
    add_files("tests/cpp/settings_migration.cpp", "tests/cpp/reactions.cpp", "tests/cpp/selftest.cpp")
    add_includedirs("src")
