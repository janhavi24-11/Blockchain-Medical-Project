// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract MedicalRecords {

    enum Role { None, Patient, Doctor }

    struct Record {
        string  ipfsHash;
        address uploadedBy;
        uint256 timestamp;
        string  description;
    }

    mapping(address => Role) public roles;
    mapping(address => Record[]) private patientRecords;
    mapping(address => mapping(address => bool)) private accessPermissions;

    address public owner;

    event RoleRegistered(address indexed user, Role role);
    event RecordAdded(address indexed patient, address indexed doctor, string ipfsHash, uint256 timestamp);
    event AccessGranted(address indexed patient, address indexed doctor);
    event AccessRevoked(address indexed patient, address indexed doctor);

    modifier onlyDoctor() {
        require(roles[msg.sender] == Role.Doctor, "Not a doctor");
        _;
    }

    modifier onlyPatient() {
        require(roles[msg.sender] == Role.Patient, "Not a patient");
        _;
    }

    modifier hasAccess(address patient) {
        require(
            msg.sender == patient || accessPermissions[patient][msg.sender],
            "Access denied"
        );
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    function registerRole(uint8 _role) external {
        require(roles[msg.sender] == Role.None, "Role already set");
        require(_role == 1 || _role == 2, "Invalid role");
        roles[msg.sender] = Role(_role);
        emit RoleRegistered(msg.sender, Role(_role));
    }

    function getRole(address _user) external view returns (string memory) {
        Role r = roles[_user];
        if (r == Role.Patient) return "Patient";
        if (r == Role.Doctor)  return "Doctor";
        return "None";
    }

    function addRecord(
        address _patient,
        string calldata _ipfsHash,
        string calldata _desc
    ) external onlyDoctor {
        require(roles[_patient] == Role.Patient, "Target is not a patient");
        require(bytes(_ipfsHash).length > 0, "IPFS hash required");
        patientRecords[_patient].push(Record({
            ipfsHash:    _ipfsHash,
            uploadedBy:  msg.sender,
            timestamp:   block.timestamp,
            description: _desc
        }));
        emit RecordAdded(_patient, msg.sender, _ipfsHash, block.timestamp);
    }

    function getRecords(address _patient)
        external view hasAccess(_patient)
        returns (Record[] memory)
    {
        return patientRecords[_patient];
    }

    function getRecordCount(address _patient) external view returns (uint256) {
        return patientRecords[_patient].length;
    }

    function grantAccess(address _doctor) external onlyPatient {
        require(roles[_doctor] == Role.Doctor, "Target is not a doctor");
        accessPermissions[msg.sender][_doctor] = true;
        emit AccessGranted(msg.sender, _doctor);
    }

    function revokeAccess(address _doctor) external onlyPatient {
        accessPermissions[msg.sender][_doctor] = false;
        emit AccessRevoked(msg.sender, _doctor);
    }

    function checkAccess(address _patient, address _doctor)
        external view returns (bool)
    {
        return accessPermissions[_patient][_doctor];
    }
}
