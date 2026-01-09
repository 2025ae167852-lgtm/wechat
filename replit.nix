{ pkgs }: {
  deps = [
    pkgs.nodejs-18_x
    pkgs.postgresql_14
    pkgs.redis
    pkgs.mongodb-6_0
    pkgs.python310
    pkgs.python310Packages.pip
    pkgs.openssl
    pkgs.git
    pkgs.wget
    pkgs.curl
    pkgs.gcc
    pkgs.make
    pkgs.gnumake
    pkgs.pkg-config
  ];

  env = {
    LD_LIBRARY_PATH = pkgs.lib.makeLibraryPath [
      pkgs.stdenv.cc.cc.lib
      pkgs.zlib
      pkgs.openssl
    ];
    PYTHONPATH = "${pkgs.python310}/bin/python";
  };
}
