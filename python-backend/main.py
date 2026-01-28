import numpy as np
import matplotlib.pyplot as plt

# Initial control points (before transformation)
initial_control_points = [np.array([0, 0, 0]), np.array([0.33, 0, 0]), np.array([0.67, 0, 0]), np.array([1, 0, 0])]


def get_R_x(phi_x):
    R_x = np.zeros((3,3))
    R_x[0][0] = 1.0
    R_x[1][1] = np.cos(phi_x)
    R_x[1][2] = -np.sin(phi_x)
    R_x[2][1] = np.sin(phi_x)
    R_x[2][2] = np.cos(phi_x)
    return R_x

def get_R_y(phi_y):
    R_y = np.zeros((3,3))
    R_y[0][0] = np.cos(phi_y)
    R_y[0][2] = np.sin(phi_y)
    R_y[1][1] = 1.0
    R_y[2][0] = -np.sin(phi_y)
    R_y[2][2] = np.cos(phi_y)
    return R_y

def get_R_z(phi_z):
    R_z = np.zeros((3,3))
    R_z[0][0] = np.cos(phi_z)
    R_z[0][1] = -np.sin(phi_z)
    R_z[1][0] = np.sin(phi_z)
    R_z[1][1] = np.cos(phi_z)
    R_z[2][2] = 1.0
    return R_z

def B_cubic(t, control_points):
    P_0, P_1, P_2, P_3 = control_points
    return (
        ((1 - t) ** 3) * P_0
        + (3 * (1 - t) ** 2) * t * P_1
        + (3 * (1 - t)) * (t**2) * P_2
        + (t**3) * P_3
    )


def main():
    print("Hello from python-backend!")
    
    phi_x = np.pi/4
    phi_y = np.pi/2
    phi_z = 0

    R_x = get_R_x(phi_x)
    R_y = get_R_y(phi_y)
    R_z = get_R_z(phi_z)

    R = R_x@R_y@R_z

    # Apply rotation transformation to each control point
    control_points = [R @ p for p in initial_control_points]

    # Generate points along the Bézier curve
    t_values = np.linspace(0, 1, 100)
    res = np.asarray([B_cubic(t, control_points) for t in t_values])
    print(res.shape)
    print(res[0])

    # Create 3D plot
    fig = plt.figure(figsize=(10, 8))
    ax = fig.add_subplot(111, projection="3d")

    # Extract x, y, z coordinates
    x = res[:, 0]
    y = res[:, 1]
    z = res[:, 2]

    # Plot the curve
    ax.plot(x, y, z, "b-", linewidth=2, label="Cubic Bézier Curve")

    # Plot control points
    cp_array = np.array(control_points)
    ax.scatter(
        cp_array[:, 0],
        cp_array[:, 1],
        cp_array[:, 2],
        c="red",
        s=100,
        marker="o",
        label="Control Points",
    )

    # Labels and title
    ax.set_xlabel("X")
    ax.set_ylabel("Y")
    ax.set_zlabel("Z")
    ax.set_title("3D Cubic Bézier Curve Visualization")
    ax.legend()
    ax.grid(True)

    plt.show()


if __name__ == "__main__":
    main()
